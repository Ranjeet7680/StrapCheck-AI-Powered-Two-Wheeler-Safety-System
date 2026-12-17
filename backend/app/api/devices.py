"""Smart helmet IoT device pairing, status, and BLE/MQTT telemetry endpoints."""

from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.ws import ws_manager
from app.database import get_db
from app.models.entities import IoTDevice, SensorReading, User
from app.schemas.schemas import DevicePairRequest, IoTDeviceOut, TelemetryPayload
from app.security.auth import get_current_user

router = APIRouter(prefix="/api/devices", tags=["IoT Devices"])


async def _attach_latest_reading(db: AsyncSession, device: IoTDevice) -> IoTDeviceOut:
    reading_res = await db.execute(
        select(SensorReading)
        .where(SensorReading.device_id == device.id)
        .order_by(desc(SensorReading.recorded_at))
        .limit(1)
    )
    latest = reading_res.scalar_one_or_none()
    out = IoTDeviceOut.model_validate(device)
    if latest:
        out.latest_reading = {
            "buckle_closed": latest.buckle_closed,
            "strap_tension_n": latest.strap_tension_n,
            "battery_percent": latest.battery_percent,
            "accel_g": latest.accel_g,
            "recorded_at": latest.recorded_at.isoformat(),
        }
    return out


@router.post("/pair", response_model=IoTDeviceOut, status_code=status.HTTP_201_CREATED)
async def pair_device(
    payload: DevicePairRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    now = datetime.now(timezone.utc)
    existing_res = await db.execute(select(IoTDevice).where(IoTDevice.device_uid == payload.device_uid))
    device = existing_res.scalar_one_or_none()

    if device is None:
        device = IoTDevice(
            user_id=current_user.id,
            device_uid=payload.device_uid,
            device_name=payload.device_name,
            protocol=payload.protocol,
            firmware_version=payload.firmware_version,
            battery_percent=92,
            connection_status="simulated" if payload.is_simulated else "connected",
            is_simulated=payload.is_simulated,
            last_heartbeat_at=now,
        )
        db.add(device)
        await db.flush()
    else:
        device.user_id = current_user.id
        device.device_name = payload.device_name
        device.protocol = payload.protocol
        device.firmware_version = payload.firmware_version
        device.is_simulated = payload.is_simulated
        device.connection_status = "simulated" if payload.is_simulated else "connected"
        device.last_heartbeat_at = now

    db.add(
        SensorReading(
            device_id=device.id,
            buckle_closed=False,
            strap_tension_n=0.0,
            battery_percent=device.battery_percent,
            accel_g=1.0,
            recorded_at=now,
        )
    )
    await db.commit()
    await db.refresh(device)
    return await _attach_latest_reading(db, device)


@router.get("/status", response_model=list[IoTDeviceOut])
async def get_devices_status(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(IoTDevice)
        .where(IoTDevice.user_id == current_user.id)
        .order_by(desc(IoTDevice.updated_at))
    )
    devices = result.scalars().all()
    return [await _attach_latest_reading(db, d) for d in devices]


@router.post("/{device_id}/telemetry", response_model=IoTDeviceOut)
async def ingest_device_telemetry(
    device_id: str,
    payload: TelemetryPayload,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(IoTDevice).where(IoTDevice.id == device_id, IoTDevice.user_id == current_user.id)
    )
    device = result.scalar_one_or_none()
    if device is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="IoT device not found.")

    now = datetime.now(timezone.utc)
    device.battery_percent = payload.battery_percent
    device.last_heartbeat_at = now
    device.connection_status = "simulated" if device.is_simulated else "connected"

    reading = SensorReading(
        device_id=device.id,
        buckle_closed=payload.buckle_closed,
        strap_tension_n=payload.strap_tension_n,
        battery_percent=payload.battery_percent,
        accel_g=payload.accel_g,
        recorded_at=now,
    )
    db.add(reading)
    await db.commit()
    await db.refresh(device)

    await ws_manager.broadcast_to_user(
        current_user.id,
        {
            "type": "iot_telemetry",
            "device_id": device.id,
            "buckle_closed": payload.buckle_closed,
            "strap_tension_n": payload.strap_tension_n,
            "battery_percent": payload.battery_percent,
            "accel_g": payload.accel_g,
            "possible_crash_spike": bool(payload.accel_g and payload.accel_g >= 4.0),
        },
    )
    return await _attach_latest_reading(db, device)
