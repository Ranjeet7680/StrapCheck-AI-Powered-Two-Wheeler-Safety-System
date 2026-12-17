package com.strapcheck.ai

import android.Manifest
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp

/**
 * StrapCheck AI Android Scaffold (Kotlin + Jetpack Compose + CameraX + TFLite integration hook).
 * Tagline: Strap Before You Start. Ride Safe. Save Lives.
 */
class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            MaterialTheme(
                colorScheme = darkColorScheme(
                    primary = Color(0xFF22C55E),
                    secondary = Color(0xFF2563EB),
                    background = Color(0xFF080D17),
                    surface = Color(0xFF111827),
                    error = Color(0xFFEF4444)
                )
            ) {
                StrapCheckMobileScreen()
            }
        }
    }
}

@Composable
fun StrapCheckMobileScreen() {
    var riderHelmet by remember { mutableStateOf(false) }
    var riderStrap by remember { mutableStateOf(false) }
    var manualFit by remember { mutableStateOf(false) }
    var passengerPresent by remember { mutableStateOf(false) }
    var passengerHelmet by remember { mutableStateOf(false) }
    var passengerStrap by remember { mutableStateOf(false) }

    val checksComplete = riderHelmet && riderStrap && manualFit &&
        (!passengerPresent || (passengerHelmet && passengerStrap))

    Surface(modifier = Modifier.fillMaxSize(), color = MaterialTheme.colorScheme.background) {
        Column(modifier = Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Text(
                text = "StrapCheck AI",
                style = MaterialTheme.typography.headlineMedium,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.primary
            )
            Text(
                text = "Pre-Ride Verification & On-Device TFLite Scanner Scaffold",
                style = MaterialTheme.typography.bodyMedium,
                color = Color(0xFF94A3B8)
            )
            Spacer(modifier = Modifier.height(8.dp))

            ChecklistRow("Rider wearing helmet", riderHelmet) { riderHelmet = it }
            ChecklistRow("Rider chin strap checked", riderStrap) { riderStrap = it }
            ChecklistRow("Manual two-finger fit inspected", manualFit) { manualFit = it }
            ChecklistRow("Passenger travelling (pillion)", passengerPresent) { passengerPresent = it }

            if (passengerPresent) {
                ChecklistRow("Passenger wearing helmet", passengerHelmet) { passengerHelmet = it }
                ChecklistRow("Passenger chin strap checked", passengerStrap) { passengerStrap = it }
            }

            Card(
                colors = CardDefaults.cardColors(
                    containerColor = if (checksComplete) Color(0xFF14532D) else Color(0xFF78350F)
                )
            ) {
                Text(
                    text = if (checksComplete) "Checks completed — Ride attentively"
                    else "Safety checks incomplete — Finish remaining items",
                    modifier = Modifier.padding(16.dp),
                    color = Color.White,
                    fontWeight = FontWeight.SemiBold
                )
            }
        }
    }
}

@Composable
private fun ChecklistRow(label: String, checked: Boolean, onCheckedChange: (Boolean) -> Unit) {
    Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 14.dp, vertical = 8.dp),
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Text(text = label, color = Color.White)
            Checkbox(checked = checked, onCheckedChange = onCheckedChange)
        }
    }
}
