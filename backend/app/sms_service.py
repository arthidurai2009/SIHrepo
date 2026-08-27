import os
import json
from typing import List, Dict, Any
from twilio.rest import Client

TWILIO_SID = os.getenv("TWILIO_ACCOUNT_SID")
TWILIO_TOKEN = os.getenv("TWILIO_AUTH_TOKEN")
TWILIO_FROM = os.getenv("TWILIO_FROM_NUMBER")
MANAGER_NUMBER = os.getenv("MANAGER_NUMBER", "+18008377246") # Default +1-800-TERRAIN emergency desk

twilio_client = None
if TWILIO_SID and TWILIO_TOKEN and not TWILIO_SID.startswith("your_"):
    try:
        twilio_client = Client(TWILIO_SID, TWILIO_TOKEN)
    except Exception as e:
        print(f"[SMSService] Twilio initialization warning: {e}")

async def dispatch_emergency_sms(
    user_name: str,
    lat: float,
    lon: float,
    message: str,
    phone: str | None = None,
    emergency_contacts: List[str] | None = None
) -> Dict[str, Any]:
    """
    Sends emergency SMS alerts containing live coordinates and rescue link.
    """
    maps_link = f"https://maps.google.com/?q={lat:.5f},{lon:.5f}"
    sms_body = (
        f"TERRAINGUARD SOS ALERT\n"
        f"User: {user_name or 'Citizen in Distress'}\n"
        f"Location: {lat:.5f}, {lon:.5f}\n"
        f"GPS Map: {maps_link}\n"
        f"Message: {message}\n"
        f"IMMEDIATE DISPATCH REQUIRED."
    )
    
    recipients = []
    if MANAGER_NUMBER:
        recipients.append(MANAGER_NUMBER)
    if phone:
        recipients.append(phone)
    if emergency_contacts:
        for contact in emergency_contacts:
            if contact and contact not in recipients:
                recipients.append(contact)
                
    sent_list = []
    errors = []

    for recipient in recipients:
        if twilio_client and TWILIO_FROM and not recipient.startswith("mock_"):
            try:
                msg = twilio_client.messages.create(
                    body=sms_body,
                    from_=TWILIO_FROM,
                    to=recipient
                )
                sent_list.append({"number": recipient, "sid": msg.sid, "status": "sent"})
            except Exception as ex:
                errors.append({"number": recipient, "error": str(ex)})
                # Log simulated fallback
                sent_list.append({"number": recipient, "sid": f"SIM_FALLBACK_{int(lat*1000)}", "status": "simulated"})
        else:
            # Simulated dispatch for local testing & non-configured Twilio accounts
            sent_list.append({"number": recipient, "sid": f"SIM_DISPATCH_{len(sent_list)+1}", "status": "simulated"})
            try:
                print(f"[SMSService] [SIMULATED SMS DISPATCH] -> To: {recipient} | Body: {sms_body[:80]}...")
            except Exception:
                pass

    return {
        "success": True,
        "recipients_count": len(recipients),
        "sent": sent_list,
        "errors": errors,
        "message_preview": sms_body
    }
