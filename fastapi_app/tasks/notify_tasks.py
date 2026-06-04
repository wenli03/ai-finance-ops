from fastapi_app.tasks.celery_app import celery_app


@celery_app.task
def send_notification(user_id: str, notif_type: str, content: str):
    return {"user_id": user_id, "type": notif_type, "content": content}
