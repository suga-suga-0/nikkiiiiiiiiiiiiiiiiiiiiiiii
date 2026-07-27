from django.contrib.auth.models import User
from django.db import models


# ---------------------------------
# 日記モデル
# ---------------------------------
class Diary(models.Model):
    # React Nativeで設定したユーザーID
    user_id = models.CharField(
        max_length=100,
        db_index=True,
    )

    # SNSなどに表示するユーザー名
    user_name = models.CharField(
        max_length=50,
        default="ユーザー",
    )

    # 日記の日付
    date = models.DateField()

    # 感情名
    emotion = models.CharField(
        max_length=50,
    )

    # 感情の絵文字
    emotion_emoji = models.CharField(
        max_length=10,
        blank=True,
    )

    # 感情スコア
    emotion_score = models.IntegerField(
        default=3,
    )

    # 日記本文
    content = models.TextField()

    # タグ
    tags = models.CharField(
        max_length=200,
        blank=True,
    )

    # 投稿画像
    image = models.ImageField(
        upload_to="diary_images/",
        blank=True,
        null=True,
    )

    # SNSに公開するかどうか
    is_public = models.BooleanField(
        default=False,
        db_index=True,
    )

    # いいね数
    likes = models.PositiveIntegerField(
        default=0,
    )

    # 作成日時
    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    def __str__(self):
        return (
            f"{self.user_name}: "
            f"{self.date} - "
            f"{self.emotion}"
        )


# ---------------------------------
# 日記のいいねモデル
# ---------------------------------
class DiaryLike(models.Model):
    diary = models.ForeignKey(
        Diary,
        on_delete=models.CASCADE,
        related_name="diary_likes",
    )

    # いいねしたユーザーのID
    user_id = models.CharField(
        max_length=100,
        db_index=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=[
                    "diary",
                    "user_id",
                ],
                name="unique_diary_like_user",
            )
        ]

    def __str__(self):
        return (
            f"{self.user_id} "
            f"→ 日記{self.diary_id}"
        )


# ---------------------------------
# ユーザープロフィール
# ---------------------------------
class UserProfile(models.Model):
    # React Native側で使用するユーザーID
    user_id = models.CharField(
        max_length=100,
        unique=True,
        null=True,
        blank=True,
        db_index=True,
    )

    # SNSなどに表示する名前
    name = models.CharField(
        max_length=50,
        blank=True,
    )

    # Djangoのハッシュ化されたパスワードを保存
    password = models.CharField(
        max_length=128,
        blank=True,
    )

    # プロフィール画像
    profile_image = models.ImageField(
        upload_to="profile_images/",
        blank=True,
        null=True,
    )

    # チュートリアルを完了したか
    tutorial_done = models.BooleanField(
        default=False,
    )

    def __str__(self):
        if self.name:
            return self.name

        if self.user_id:
            return self.user_id

        return "名無しユーザー"


# ---------------------------------
# 旧SNS機能との互換性用
# 新しいSNS機能ではDiaryを利用
# ---------------------------------
class Hashtag(models.Model):
    name = models.CharField(
        max_length=50,
        unique=True,
    )

    def __str__(self):
        return f"#{self.name}"


# ---------------------------------
# 旧SNS投稿モデル
# ---------------------------------
class Post(models.Model):
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="posts",
    )

    text = models.TextField()

    image = models.ImageField(
        upload_to="post_images/",
        blank=True,
        null=True,
    )

    hashtags = models.ManyToManyField(
        Hashtag,
        blank=True,
        related_name="posts",
    )

    liked_by = models.ManyToManyField(
        User,
        blank=True,
        related_name="liked_posts",
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    def __str__(self):
        return (
            f"{self.user.username}の投稿: "
            f"{self.text[:15]}..."
        )