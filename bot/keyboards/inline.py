from __future__ import annotations

from telegram import InlineKeyboardButton, InlineKeyboardMarkup


def main_menu_keyboard() -> InlineKeyboardMarkup:
    return InlineKeyboardMarkup(
        [
            [
                InlineKeyboardButton("استعلام سفارش", callback_data="bot:order"),
                InlineKeyboardButton("مدیریت", callback_data="bot:admin"),
            ],
            [
                InlineKeyboardButton("بکاپ", callback_data="bot:backup"),
                InlineKeyboardButton("Restore", callback_data="bot:restore"),
            ],
        ]
    )


def admin_dashboard_keyboard() -> InlineKeyboardMarkup:
    return InlineKeyboardMarkup(
        [
            [
                InlineKeyboardButton("Backup Now", callback_data="bot:backup_now"),
                InlineKeyboardButton("Restore", callback_data="bot:restore"),
            ],
            [
                InlineKeyboardButton("آخرین وضعیت", callback_data="bot:stats"),
                InlineKeyboardButton("راهنما", callback_data="bot:help"),
            ],
        ]
    )

