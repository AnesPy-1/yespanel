from __future__ import annotations

from django.db.models.signals import post_save
from django.dispatch import receiver

from apps.bot_manager.models import BotEvent
from apps.bot_manager.services import create_event
from apps.orders.models import Order, OrderStatus
from apps.payments.models import Payment
from apps.users.models import User


@receiver(post_save, sender=Order)
def on_order_saved(sender, instance: Order, created: bool, **kwargs):
    if created:
        create_event(
            event_type=BotEvent.EventType.ORDER_CREATED,
            title=f"New order {instance.order_number}",
            message=f"Order {instance.order_number} created for {instance.telegram_id}",
            order=instance,
            payload={"order_id": str(instance.id)},
        )
    elif instance.status == OrderStatus.PAID:
        create_event(
            event_type=BotEvent.EventType.ORDER_PAID,
            title=f"Order paid {instance.order_number}",
            message=f"Order {instance.order_number} has been paid",
            order=instance,
            payload={"order_id": str(instance.id)},
        )


@receiver(post_save, sender=Payment)
def on_payment_saved(sender, instance: Payment, created: bool, **kwargs):
    event_type = BotEvent.EventType.PAYMENT_CREATED if created else BotEvent.EventType.PAYMENT_PAID
    create_event(
        event_type=event_type,
        title=f"Payment {instance.status} for {instance.order.order_number}",
        message=f"Payment {instance.status} for order {instance.order.order_number}",
        order=instance.order,
        payload={
            "payment_id": str(instance.id),
            "gateway": instance.gateway,
            "amount": instance.amount,
            "authority": instance.authority,
            "reference_id": instance.reference_id,
            "status": instance.status,
        },
    )


@receiver(post_save, sender=User)
def on_user_saved(sender, instance: User, created: bool, **kwargs):
    event_type = BotEvent.EventType.USER_CREATED if created else BotEvent.EventType.USER_UPDATED
    create_event(
        event_type=event_type,
        title=f"User {instance.phone}",
        message=f"User {instance.phone} has been {'created' if created else 'updated'}",
        user=instance,
        payload={"user_id": str(instance.id), "phone": instance.phone},
    )
