from django.urls import path

from . import views


urlpatterns = [
    # 日記を保存
    path(
        "save-diary/",
        views.save_diary,
        name="save_diary",
    ),

    # 指定日の自分の日記を取得
    path(
        "get-diaries/",
        views.get_diaries,
        name="get_diaries",
    ),

    # 自分の日記件数を取得
    path(
        "get-diary-count/",
        views.get_diary_count,
        name="get_diary_count",
    ),

    # 日記を1件削除
    path(
        "delete-diary/<int:diary_id>/",
        views.delete_diary,
        name="delete_diary",
    ),

    # 自分の日記をすべて削除
    path(
        "delete-all-diaries/",
        views.delete_all_diaries,
        name="delete_all_diaries",
    ),

    # 日記を編集
    path(
        "update-diary/<int:diary_id>/",
        views.update_diary,
        name="update_diary",
    ),

    # 週間感情分析
    path(
        "weekly-analytics/",
        views.weekly_analytics,
        name="weekly_analytics",
    ),

    # SNSタイムライン
    path(
        "sns-timeline/",
        views.get_sns_timeline,
        name="get_sns_timeline",
    ),

    # いいねを付ける・解除する
    path(
        "toggle-like/<int:diary_id>/",
        views.toggle_like,
        name="toggle_like",
    ),

    # ユーザーID変更用パスワードを設定
    path(
        "user/set-password/",
        views.set_user_password,
        name="set_user_password",
    ),

    # パスワードを確認してユーザーIDを変更
    path(
        "user/change-id/",
        views.change_user_id,
        name="change_user_id",
    ),
    path(
    "user/profile-image/",
    views.save_profile_image,
    name="save_profile_image",
),

path(
    "user/profile/",
    views.get_user_profile,
    name="get_user_profile",
),
]