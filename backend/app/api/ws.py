"""WebSocket connection manager for real-time IoT telemetry and SOS alerts."""

from collections import defaultdict
from fastapi import APIRouter, WebSocket, WebSocketDisconnect

router = APIRouter(tags=["WebSockets"])


class ConnectionManager:
    def __init__(self) -> None:
        self.active_connections: dict[str, list[WebSocket]] = defaultdict(list)

    async def connect(self, user_id: str, websocket: WebSocket) -> None:
        await websocket.accept()
        self.active_connections[user_id].append(websocket)

    def disconnect(self, user_id: str, websocket: WebSocket) -> None:
        conns = self.active_connections.get(user_id, [])
        if websocket in conns:
            conns.remove(websocket)

    async def broadcast_to_user(self, user_id: str, payload: dict) -> None:
        for ws in list(self.active_connections.get(user_id, [])):
            try:
                await ws.send_json(payload)
            except Exception:
                self.disconnect(user_id, ws)


ws_manager = ConnectionManager()


@router.websocket("/ws/telemetry/{user_id}")
async def telemetry_websocket(websocket: WebSocket, user_id: str) -> None:
    await ws_manager.connect(user_id, websocket)
    await websocket.send_json({"type": "connected", "user_id": user_id})
    try:
        while True:
            data = await websocket.receive_json()
            await websocket.send_json({"type": "ack", "received": data})
    except WebSocketDisconnect:
        ws_manager.disconnect(user_id, websocket)
