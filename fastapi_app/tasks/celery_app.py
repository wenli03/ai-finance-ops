from celery import Celery
from fastapi_app.config import settings

celery_app = Celery("fastapi_app", broker=settings.redis_url, backend=settings.redis_url)
celery_app.conf.update(task_serializer="json", result_serializer="json", accept_content=["json"], timezone="Asia/Shanghai", enable_utc=True, beat_schedule={})
