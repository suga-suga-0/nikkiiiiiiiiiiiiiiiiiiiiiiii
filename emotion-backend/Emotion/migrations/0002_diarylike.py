from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    dependencies = [
        ("Emotion", "0001_initial"),
    ]

    operations = [
        migrations.CreateModel(
            name="DiaryLike",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True,
                        primary_key=True,
                        serialize=False,
                        verbose_name="ID",
                    ),
                ),
                ("user_id", models.CharField(db_index=True, max_length=100)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                (
                    "diary",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="diary_likes",
                        to="Emotion.diary",
                    ),
                ),
            ],
        ),
        migrations.AddConstraint(
            model_name="diarylike",
            constraint=models.UniqueConstraint(
                fields=("diary", "user_id"),
                name="unique_diary_like_user",
            ),
        ),
    ]
