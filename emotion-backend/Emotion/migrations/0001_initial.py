from django.db import migrations, models
import django.db.models.deletion
from django.conf import settings

class Migration(migrations.Migration):
    initial = True
    dependencies = [migrations.swappable_dependency(settings.AUTH_USER_MODEL)]
    operations = [
        migrations.CreateModel(
            name="Diary",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("user_id", models.CharField(db_index=True, max_length=100)),
                ("user_name", models.CharField(default="ユーザー", max_length=50)),
                ("date", models.DateField()),
                ("emotion", models.CharField(max_length=50)),
                ("emotion_emoji", models.CharField(blank=True, max_length=10)),
                ("emotion_score", models.IntegerField(default=3)),
                ("content", models.TextField()),
                ("tags", models.CharField(blank=True, max_length=200)),
                ("image", models.ImageField(blank=True, null=True, upload_to="diary_images/")),
                ("is_public", models.BooleanField(db_index=True, default=False)),
                ("likes", models.PositiveIntegerField(default=0)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
            ],
        ),
        migrations.CreateModel(name="Hashtag", fields=[("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")), ("name", models.CharField(max_length=50, unique=True))]),
        migrations.CreateModel(name="UserProfile", fields=[("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")), ("name", models.CharField(blank=True, max_length=50)), ("tutorial_done", models.BooleanField(default=False))]),
        migrations.CreateModel(name="Post", fields=[("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")), ("text", models.TextField()), ("image", models.ImageField(blank=True, null=True, upload_to="post_images/")), ("created_at", models.DateTimeField(auto_now_add=True)), ("hashtags", models.ManyToManyField(blank=True, related_name="posts", to="Emotion.hashtag")), ("liked_by", models.ManyToManyField(blank=True, related_name="liked_posts", to=settings.AUTH_USER_MODEL)), ("user", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="posts", to=settings.AUTH_USER_MODEL))]),
    ]
