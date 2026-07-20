from __future__ import annotations

from ninja import Router
from ninja.errors import HttpError

from apps.authentication.auth import JWTAuth
from apps.support.schemas import TicketCreateIn, TicketOut
from apps.support.services import SupportService

router = Router(tags=["Support"])
service = SupportService()


@router.get("/", response=list[TicketOut], auth=JWTAuth())
def list_tickets(request):
    return request.auth.tickets.all()


@router.post("/", response=TicketOut, auth=JWTAuth())
def create_ticket(request, payload: TicketCreateIn):
    try:
        ticket = service.create_ticket(
            user=request.auth,
            subject=payload.subject,
            description=payload.description,
            priority=payload.priority,
        )
    except Exception as exc:
        raise HttpError(400, str(exc)) from exc
    return ticket

