import datetime
import json

from django.contrib.auth.hashers import check_password, make_password
from django.db import transaction
from django.db.models import Avg
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt

from .models import Diary, DiaryLike, UserProfile


EMOTION_SCORE_MAP = {
    "怒り": 1,
    "悲しみ": 2,
    "普通": 3,
    "楽しい": 4,
    "喜び・うれしい": 5,
}

EMOTION_EMOJI_MAP = {
    "怒り": "😡",
    "悲しみ": "😢",
    "普通": "😐",
    "楽しい": "😆",
    "喜び・うれしい": "😊",
}


def _bool_value(value):
    return str(value).lower() in ("1", "true", "yes", "on")


def _diary_json(request, diary):
    image_url = None
    profile_image_url = None

    # 日記に添付された画像
    if diary.image:
        image_url = request.build_absolute_uri(
            diary.image.url
        )

    # 投稿者のプロフィール画像
    try:
        profile = UserProfile.objects.get(
            user_id=diary.user_id
        )

        if profile.profile_image:
            profile_image_url = request.build_absolute_uri(
                profile.profile_image.url
            )
    except UserProfile.DoesNotExist:
        pass

    return {
        "id": diary.id,
        "user_id": diary.user_id,
        "user_name": diary.user_name,
        "date": str(diary.date),
        "emotion": diary.emotion,
        "emotion_emoji": diary.emotion_emoji,
        "emotion_score": diary.emotion_score,
        "content": diary.content,
        "tags": diary.tags,
        "image_url": image_url,
        "profile_image_url": profile_image_url,
        "is_public": diary.is_public,
        "likes": diary.diary_likes.count(),
        "created_at": diary.created_at.isoformat(),
    }


# ---------------------------------
# 日記を保存する
# ---------------------------------
@csrf_exempt
def save_diary(request):
    if request.method != "POST":
        return JsonResponse(
            {"error": "POSTで送ってください"},
            status=405,
        )

    # 画像付きFormDataと従来JSONの両方に対応
    if (
        request.content_type
        and "multipart/form-data" in request.content_type
    ):
        data = request.POST
        image = request.FILES.get("image")
    else:
        try:
            data = json.loads(request.body or "{}")
        except json.JSONDecodeError:
            return JsonResponse(
                {"error": "送信データの形式が正しくありません"},
                status=400,
            )

        image = None

    user_id = str(
        data.get("user_id", "")
    ).strip()

    user_name = str(
        data.get("user_name", "ユーザー")
    ).strip() or "ユーザー"

    date = data.get("date")
    emotion = data.get("emotion")

    content = str(
        data.get("content", "")
    ).strip()

    tags = data.get("tags", "") or ""

    if not user_id:
        return JsonResponse(
            {"error": "ユーザーIDがありません"},
            status=400,
        )

    if not date:
        return JsonResponse(
            {"error": "日付がありません"},
            status=400,
        )

    if emotion not in EMOTION_SCORE_MAP:
        return JsonResponse(
            {"error": "感情が正しくありません"},
            status=400,
        )

    if not content:
        return JsonResponse(
            {"error": "日記本文を入力してください"},
            status=400,
        )

    try:
        emotion_score = int(
            data.get(
                "emotion_score",
                EMOTION_SCORE_MAP[emotion],
            )
        )
    except (TypeError, ValueError):
        return JsonResponse(
            {"error": "感情スコアが正しくありません"},
            status=400,
        )

    if emotion_score != EMOTION_SCORE_MAP[emotion]:
        return JsonResponse(
            {"error": "感情とスコアが一致しません"},
            status=400,
        )

    diary = Diary.objects.create(
        user_id=user_id,
        user_name=user_name,
        date=date,
        emotion=emotion,
        emotion_emoji=EMOTION_EMOJI_MAP[emotion],
        emotion_score=emotion_score,
        content=content,
        tags=str(tags),
        image=image,
        is_public=_bool_value(
            data.get("is_public", False)
        ),
    )

    return JsonResponse(
        {
            "message": "日記を保存しました",
            "diary": _diary_json(request, diary),
        },
        status=201,
    )


# ---------------------------------
# 指定日の自分の日記を取得する
# ---------------------------------
def get_diaries(request):
    if request.method != "GET":
        return JsonResponse(
            {"error": "GETでアクセスしてください"},
            status=405,
        )

    selected_date = request.GET.get("date")

    user_id = request.GET.get(
        "user_id",
        "",
    ).strip()

    if not selected_date or not user_id:
        return JsonResponse(
            {"error": "日付とユーザーIDが必要です"},
            status=400,
        )

    diaries = Diary.objects.filter(
        date=selected_date,
        user_id=user_id,
    ).order_by("-created_at")

    return JsonResponse({
        "diaries": [
            _diary_json(request, diary)
            for diary in diaries
        ]
    })


# ---------------------------------
# 自分の日記件数を取得する
# ---------------------------------
def get_diary_count(request):
    if request.method != "GET":
        return JsonResponse(
            {"error": "GETでアクセスしてください"},
            status=405,
        )

    user_id = request.GET.get(
        "user_id",
        "",
    ).strip()

    if not user_id:
        return JsonResponse(
            {"error": "ユーザーIDが必要です"},
            status=400,
        )

    count = Diary.objects.filter(
        user_id=user_id
    ).count()

    return JsonResponse({
        "count": count
    })


# ---------------------------------
# 日記を1件削除する
# ---------------------------------
@csrf_exempt
def delete_diary(request, diary_id):
    if request.method != "DELETE":
        return JsonResponse(
            {"error": "DELETEで送ってください"},
            status=405,
        )

    user_id = request.GET.get(
        "user_id",
        "",
    ).strip()

    if not user_id:
        return JsonResponse(
            {"error": "ユーザーIDが必要です"},
            status=400,
        )

    try:
        diary = Diary.objects.get(
            id=diary_id,
            user_id=user_id,
        )
    except Diary.DoesNotExist:
        return JsonResponse(
            {"error": "日記が見つかりません"},
            status=404,
        )

    diary.delete()

    return JsonResponse({
        "message": "日記を削除しました",
        "id": diary_id,
    })


# ---------------------------------
# 自分の日記をすべて削除する
# ---------------------------------
@csrf_exempt
def delete_all_diaries(request):
    if request.method != "DELETE":
        return JsonResponse(
            {"error": "DELETEで送ってください"},
            status=405,
        )

    user_id = request.GET.get(
        "user_id",
        "",
    ).strip()

    if not user_id:
        return JsonResponse(
            {"error": "ユーザーIDが必要です"},
            status=400,
        )

    queryset = Diary.objects.filter(
        user_id=user_id
    )

    deleted_count = queryset.count()

    queryset.delete()

    return JsonResponse({
        "message": "すべて削除しました",
        "deleted_count": deleted_count,
    })


# ---------------------------------
# 日記を編集する
# 現在は未使用
# ---------------------------------
@csrf_exempt
def update_diary(request, diary_id):
    return JsonResponse(
        {"error": "この完成版では未使用です"},
        status=501,
    )


# ---------------------------------
# 週間感情分析
# ---------------------------------
def weekly_analytics(request):
    if request.method != "GET":
        return JsonResponse(
            {"error": "GETでアクセスしてください"},
            status=405,
        )

    user_id = request.GET.get(
        "user_id",
        "",
    ).strip()

    if not user_id:
        return JsonResponse(
            {"error": "ユーザーIDが必要です"},
            status=400,
        )

    today = datetime.date.today()

    # 今週の月曜日
    start = today - datetime.timedelta(
        days=today.weekday()
    )

    # 今週の日曜日
    end = start + datetime.timedelta(days=6)

    diaries = Diary.objects.filter(
        user_id=user_id,
        date__range=[start, end],
    ).order_by("date", "created_at")

    avg = diaries.aggregate(
        value=Avg("emotion_score")
    )["value"]

    labels = [
        "月",
        "火",
        "水",
        "木",
        "金",
        "土",
        "日",
    ]

    weekly_data = []

    for index, label in enumerate(labels):
        target = start + datetime.timedelta(
            days=index
        )

        day_avg = diaries.filter(
            date=target
        ).aggregate(
            value=Avg("emotion_score")
        )["value"]

        weekly_data.append({
            "date": label,
            "score": (
                round(float(day_avg), 2)
                if day_avg is not None
                else None
            ),
        })

    average_score = (
        round(float(avg), 2)
        if avg is not None
        else 0.0
    )

    # App.js側で気分分布とタグランキングを作るために、
    # 今週の日記の感情とタグを返す
    raw_diaries = [
        {
            "date": str(diary.date),
            "emotion": diary.emotion,
            "emotion_score": diary.emotion_score,
            "tags": diary.tags or "",
        }
        for diary in diaries
    ]

    return JsonResponse({
        "week_start": str(start),
        "week_end": str(end),
        "weekly_data": weekly_data,
        "average_score": average_score,
        "raw_diaries": raw_diaries,
    })


# ---------------------------------
# SNSタイムラインを取得する
# ---------------------------------
def get_sns_timeline(request):
    if request.method != "GET":
        return JsonResponse(
            {"error": "GETでアクセスしてください"},
            status=405,
        )

    current_user_id = request.GET.get(
        "user_id",
        "",
    ).strip()

    # 保存日時が新しい投稿から表示
    diaries = Diary.objects.filter(
        is_public=True
    ).order_by("-created_at")

    posts = []

    for diary in diaries:
        item = _diary_json(request, diary)

        item["is_mine"] = bool(
            current_user_id
            and diary.user_id == current_user_id
        )

        item["liked_by_me"] = bool(
            current_user_id
            and DiaryLike.objects.filter(
                diary=diary,
                user_id=current_user_id,
            ).exists()
        )

        posts.append(item)

    return JsonResponse(
        posts,
        safe=False,
        json_dumps_params={
            "ensure_ascii": False
        },
    )


# ---------------------------------
# いいねを付ける・解除する
# ---------------------------------
@csrf_exempt
def toggle_like(request, diary_id):
    if request.method != "POST":
        return JsonResponse(
            {"error": "POSTで送ってください"},
            status=405,
        )

    try:
        data = json.loads(request.body or "{}")
    except json.JSONDecodeError:
        return JsonResponse(
            {"error": "送信データの形式が正しくありません"},
            status=400,
        )

    user_id = str(
        data.get("user_id", "")
    ).strip()

    if not user_id:
        return JsonResponse(
            {"error": "ユーザーIDが必要です"},
            status=400,
        )

    try:
        diary = Diary.objects.get(
            id=diary_id,
            is_public=True,
        )
    except Diary.DoesNotExist:
        return JsonResponse(
            {"error": "公開日記が見つかりません"},
            status=404,
        )

    existing_like = DiaryLike.objects.filter(
        diary=diary,
        user_id=user_id,
    ).first()

    if existing_like:
        existing_like.delete()
        liked = False
        message = "いいねを解除しました"
    else:
        DiaryLike.objects.create(
            diary=diary,
            user_id=user_id,
        )

        liked = True
        message = "いいねしました"

    current_likes = diary.diary_likes.count()

    diary.likes = current_likes
    diary.save(update_fields=["likes"])

    return JsonResponse({
        "message": message,
        "liked": liked,
        "current_likes": current_likes,
    })


# ---------------------------------
# ユーザーID変更用パスワードを設定する
# ---------------------------------
@csrf_exempt
def set_user_password(request):
    if request.method != "POST":
        return JsonResponse(
            {"error": "POSTで送ってください"},
            status=405,
        )

    try:
        data = json.loads(request.body or "{}")
    except json.JSONDecodeError:
        return JsonResponse(
            {"error": "送信データの形式が正しくありません"},
            status=400,
        )

    user_id = str(
        data.get("user_id", "")
    ).strip()

    password = str(
        data.get("password", "")
    )

    if not user_id:
        return JsonResponse(
            {"error": "ユーザーIDが必要です"},
            status=400,
        )

    if not password:
        return JsonResponse(
            {"error": "パスワードを入力してください"},
            status=400,
        )

    if len(password) < 4:
        return JsonResponse(
            {"error": "パスワードは4文字以上にしてください"},
            status=400,
        )

    profile, created = UserProfile.objects.get_or_create(
        user_id=user_id,
        defaults={
            "name": user_id,
        },
    )

    profile.password = make_password(password)
    profile.save()

    return JsonResponse({
        "message": (
            "パスワードを設定しました"
            if created
            else "パスワードを更新しました"
        )
    })


# ---------------------------------
# パスワードを確認してユーザーIDを変更する
# ---------------------------------
@csrf_exempt
@transaction.atomic
def change_user_id(request):
    if request.method != "POST":
        return JsonResponse(
            {"error": "POSTで送ってください"},
            status=405,
        )

    try:
        data = json.loads(request.body or "{}")
    except json.JSONDecodeError:
        return JsonResponse(
            {"error": "送信データの形式が正しくありません"},
            status=400,
        )

    current_user_id = str(
        data.get("current_user_id", "")
    ).strip()

    new_user_id = str(
        data.get("new_user_id", "")
    ).strip()

    password = str(
        data.get("password", "")
    )

    if not current_user_id:
        return JsonResponse(
            {"error": "現在のユーザーIDが必要です"},
            status=400,
        )

    if not new_user_id:
        return JsonResponse(
            {"error": "新しいユーザーIDが必要です"},
            status=400,
        )

    if not password:
        return JsonResponse(
            {"error": "パスワードを入力してください"},
            status=400,
        )

    if current_user_id == new_user_id:
        return JsonResponse(
            {
                "error":
                "新しいユーザーIDが現在のIDと同じです"
            },
            status=400,
        )

    try:
        profile = UserProfile.objects.get(
            user_id=current_user_id
        )
    except UserProfile.DoesNotExist:
        return JsonResponse(
            {
                "error":
                "パスワードが設定されていません。"
                "先にパスワードを設定してください"
            },
            status=404,
        )

    if not profile.password:
        return JsonResponse(
            {
                "error":
                "パスワードが設定されていません。"
                "先にパスワードを設定してください"
            },
            status=400,
        )

    if not check_password(
        password,
        profile.password,
    ):
        return JsonResponse(
            {"error": "パスワードが違います"},
            status=403,
        )

    if UserProfile.objects.filter(
        user_id=new_user_id
    ).exclude(
        pk=profile.pk
    ).exists():
        return JsonResponse(
            {
                "error":
                "そのユーザーIDはすでに使用されています"
            },
            status=409,
        )

    # 日記のユーザーIDを変更
    Diary.objects.filter(
        user_id=current_user_id
    ).update(
        user_id=new_user_id
    )

    # いいね情報のユーザーIDを変更
    DiaryLike.objects.filter(
        user_id=current_user_id
    ).update(
        user_id=new_user_id
    )

    # ユーザープロフィールのIDを変更
    profile.user_id = new_user_id
    profile.save(update_fields=["user_id"])

    return JsonResponse({
        "message": "ユーザーIDを変更しました",
        "user_id": new_user_id,
    })

# ---------------------------------
# プロフィール画像を保存・変更する
# ---------------------------------
@csrf_exempt
def save_profile_image(request):
    if request.method != "POST":
        return JsonResponse(
            {"error": "POSTで送ってください"},
            status=405,
        )

    user_id = request.POST.get(
        "user_id",
        "",
    ).strip()

    profile_image = request.FILES.get(
        "profile_image"
    )

    if not user_id:
        return JsonResponse(
            {"error": "ユーザーIDが必要です"},
            status=400,
        )

    if not profile_image:
        return JsonResponse(
            {
                "error":
                "プロフィール画像が選択されていません"
            },
            status=400,
        )

    # 画像以外のファイルを防ぐ
    content_type = getattr(
        profile_image,
        "content_type",
        "",
    )

    if not content_type.startswith("image/"):
        return JsonResponse(
            {"error": "画像ファイルを選択してください"},
            status=400,
        )

    # 10MBを超える画像を防ぐ
    max_size = 10 * 1024 * 1024

    if profile_image.size > max_size:
        return JsonResponse(
            {"error": "画像サイズは10MB以下にしてください"},
            status=400,
        )

    try:
        profile, _ = UserProfile.objects.get_or_create(
            user_id=user_id,
            defaults={
                "name": user_id,
            },
        )

        # 以前の画像ファイルを削除してから保存
        if profile.profile_image:
            old_image = profile.profile_image
            profile.profile_image = None
            profile.save(update_fields=["profile_image"])
            old_image.delete(save=False)

        profile.profile_image = profile_image
        profile.save(update_fields=["profile_image"])

        profile_image_url = request.build_absolute_uri(
            profile.profile_image.url
        )

        return JsonResponse({
            "message": "プロフィール画像を保存しました",
            "profile_image_url": profile_image_url,
        })

    except Exception as error:
        return JsonResponse(
            {
                "error":
                "プロフィール画像を保存できませんでした",
                "details": str(error),
            },
            status=500,
        )


# ---------------------------------
# プロフィール情報を取得する
# ---------------------------------
def get_user_profile(request):
    if request.method != "GET":
        return JsonResponse(
            {"error": "GETでアクセスしてください"},
            status=405,
        )

    user_id = request.GET.get(
        "user_id",
        "",
    ).strip()

    if not user_id:
        return JsonResponse(
            {"error": "ユーザーIDが必要です"},
            status=400,
        )

    try:
        profile = UserProfile.objects.get(
            user_id=user_id
        )
    except UserProfile.DoesNotExist:
        return JsonResponse({
            "user_id": user_id,
            "name": "",
            "profile_image_url": None,
        })

    profile_image_url = None

    if profile.profile_image:
        profile_image_url = request.build_absolute_uri(
            profile.profile_image.url
        )

    return JsonResponse({
        "user_id": profile.user_id,
        "name": profile.name,
        "profile_image_url": profile_image_url,
    })