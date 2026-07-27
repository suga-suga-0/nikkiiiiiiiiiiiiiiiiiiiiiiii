# Djangoの管理画面（admin画面）を使うための機能を読み込む
from django.contrib import admin

# models.pyで作ったDiaryとUserProfileを読み込む
from .models import Diary, UserProfile, Post, Hashtag

# Diary（日記）を管理画面に登録する
# これを書くと http://127.0.0.1:8000/admin/ の管理画面で
# 日記の一覧を見たり、追加・編集・削除ができるようになる
admin.site.register(Diary)

# UserProfile（ユーザー情報）を管理画面に登録する
# これを書くと管理画面でユーザー情報
# （名前・チュートリアルを見たかなど）を管理できるようになる
admin.site.register(UserProfile)

# 新しく作ったモデルを管理画面に登録
admin.site.register(Post)
admin.site.register(Hashtag)
