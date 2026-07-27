import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';


export default function SnsScreen({ apiBaseUrl, userId }) {
  const [posts, setPosts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);


  // ---------------------------------
  // 公開されているSNS投稿を取得
  // ---------------------------------
  const fetchPosts = useCallback(async () => {
    if (!apiBaseUrl) {
      return;
    }

    setLoading(true);

    try {
      const url =
        `${apiBaseUrl}/api/sns-timeline/` +
        `?user_id=${encodeURIComponent(userId || '')}`;

      const response = await fetch(url);

      const responseText = await response.text();

      let data;

      try {
        data = responseText
          ? JSON.parse(responseText)
          : {};
      } catch (parseError) {
        throw new Error(
          `DjangoからJSON以外の応答が返されました。\n` +
          `URL: ${url}\n` +
          `状態コード: ${response.status}`
        );
      }

      if (!response.ok) {
        throw new Error(
          data.error ||
          'SNS投稿を取得できませんでした'
        );
      }

      setPosts(
        Array.isArray(data)
          ? data
          : data.posts || []
      );
    } catch (error) {
      console.log(
        'SNS取得エラー:',
        error
      );

      Alert.alert(
        '通信エラー',
        error.message || String(error)
      );
    } finally {
      setLoading(false);
    }
  }, [apiBaseUrl, userId]);


  // ---------------------------------
  // 画面を開いたときにSNS投稿を取得
  // ---------------------------------
  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);


  // ---------------------------------
  // いいねを付ける・解除する
  // ---------------------------------
  const toggleLike = async (diaryId) => {
    if (!userId) {
      Alert.alert(
        'ユーザーIDエラー',
        'いいねするにはユーザーIDが必要です'
      );

      return;
    }

    if (!diaryId) {
      Alert.alert(
        'いいねエラー',
        '日記IDが見つかりません'
      );

      return;
    }

    try {
      const url =
        `${apiBaseUrl}/api/toggle-like/${diaryId}/`;

      const response = await fetch(
        url,
        {
          method: 'POST',

          headers: {
            'Content-Type': 'application/json',
          },

          body: JSON.stringify({
            user_id: userId,
          }),
        }
      );

      const responseText = await response.text();

      let data;

      try {
        data = responseText
          ? JSON.parse(responseText)
          : {};
      } catch (parseError) {
        throw new Error(
          `DjangoからJSON以外の応答が返されました。\n` +
          `URL: ${url}\n` +
          `状態コード: ${response.status}`
        );
      }

      if (!response.ok) {
        throw new Error(
          data.error ||
          'いいねを変更できませんでした'
        );
      }

      setPosts((currentPosts) =>
        currentPosts.map((post) =>
          post.id === diaryId
            ? {
                ...post,

                likes:
                  Number(data.current_likes) || 0,

                liked_by_me:
                  Boolean(data.liked),
              }
            : post
        )
      );
    } catch (error) {
      console.log(
        'いいねエラー:',
        error
      );

      Alert.alert(
        'いいね失敗',
        error.message || String(error)
      );
    }
  };


  // ---------------------------------
  // 検索文字列を整える
  // ---------------------------------
  const cleanQuery = searchQuery
    .trim()
    .replace(/[#＃]/g, '')
    .toLowerCase();


  // ---------------------------------
  // 本文・ユーザー名・タグから検索
  // ---------------------------------
  const filteredPosts = posts.filter(
    (post) => {
      if (!cleanQuery) {
        return true;
      }

      const tags = String(
        post.tags || ''
      ).toLowerCase();

      const content = String(
        post.content || ''
      ).toLowerCase();

      const name = String(
        post.user_name || ''
      ).toLowerCase();

      return (
        tags.includes(cleanQuery) ||
        content.includes(cleanQuery) ||
        name.includes(cleanQuery)
      );
    }
  );


  // ---------------------------------
  // 画像URLを作成
  // ---------------------------------
  const getImageUri = (post) => {
    if (!post.image_url) {
      return null;
    }

    if (
      post.image_url.startsWith('http://') ||
      post.image_url.startsWith('https://')
    ) {
      return post.image_url;
    }

    return `${apiBaseUrl}${post.image_url}`;
  };


  // ---------------------------------
  // SNS画面
  // ---------------------------------
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          💬 ココロの広場
        </Text>

        <Text style={styles.headerSubTitle}>
          公開された日記だけを表示しています
        </Text>
      </View>


      <View style={styles.searchArea}>
        <TextInput
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="本文・ユーザー名・タグで検索"
          autoCapitalize="none"
          returnKeyType="search"
        />
      </View>


      {loading && posts.length === 0 ? (
        <View style={styles.loadingArea}>
          <ActivityIndicator
            size="large"
            color="#8B5E34"
          />

          <Text style={styles.loadingText}>
            公開日記を読み込み中...
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredPosts}
          keyExtractor={(item) =>
            String(item.id)
          }
          contentContainerStyle={
            styles.listContent
          }
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={fetchPosts}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyArea}>
              <Text style={styles.emptyTitle}>
                公開日記はまだありません
              </Text>

              <Text style={styles.emptyText}>
                日記画面で「SNSに公開する」を
                選んで保存してください。
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const postImageUri =
              getImageUri(item);

            return (
              <View style={styles.postCard}>
                <View style={styles.postHeader}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                      {String(
                        item.user_name || '匿'
                      ).charAt(0)}
                    </Text>
                  </View>


                  <View style={styles.postHeaderText}>
                    <Text style={styles.userName}>
                      {item.user_name ||
                        '匿名ユーザー'}
                    </Text>

                    <Text style={styles.postDate}>
                      {item.date || ''}
                    </Text>
                  </View>


                  {item.is_mine ? (
                    <Text style={styles.mineBadge}>
                      自分の投稿
                    </Text>
                  ) : null}
                </View>


                <View style={styles.emotionArea}>
                  <Text style={styles.emotionText}>
                    {item.emotion_emoji || ''}
                    {' '}
                    {item.emotion || ''}
                  </Text>

                  {item.emotion_score !== undefined ? (
                    <Text style={styles.emotionScore}>
                      感情スコア：
                      {item.emotion_score} / 5
                    </Text>
                  ) : null}
                </View>


                <Text style={styles.postContent}>
                  {item.content || ''}
                </Text>


                {postImageUri ? (
                  <Image
                    source={{
                      uri: postImageUri,
                    }}
                    style={styles.postImage}
                    resizeMode="cover"
                  />
                ) : null}


                {item.tags ? (
                  <View style={styles.tagsArea}>
                    {String(item.tags)
                      .split(',')
                      .map((tag) => tag.trim())
                      .filter(Boolean)
                      .map((tag, index) => (
                        <TouchableOpacity
                          key={`${tag}-${index}`}
                          onPress={() =>
                            setSearchQuery(tag)
                          }
                        >
                          <Text style={styles.tagText}>
                            #{tag}
                          </Text>
                        </TouchableOpacity>
                      ))}
                  </View>
                ) : null}


                <TouchableOpacity
                  style={[
                    styles.likeButton,

                    item.liked_by_me &&
                      styles.likedButton,
                  ]}
                  onPress={() =>
                    toggleLike(item.id)
                  }
                >
                  <Text
                    style={[
                      styles.likeText,

                      item.liked_by_me &&
                        styles.likedText,
                    ]}
                  >
                    {item.liked_by_me
                      ? '❤️'
                      : '🤍'}
                    {' '}
                    {Number(item.likes) || 0}
                    {' '}
                    いいね
                  </Text>
                </TouchableOpacity>
              </View>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7f1e8',
  },

  header: {
    backgroundColor: '#8B5E34',
    paddingVertical: 15,
    alignItems: 'center',
  },

  headerTitle: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold',
  },

  headerSubTitle: {
    color: '#f7eadc',
    fontSize: 12,
    marginTop: 4,
  },

  searchArea: {
    padding: 12,
    backgroundColor: '#ffffff',
  },

  searchInput: {
    backgroundColor: '#f7f1e8',
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },

  loadingArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  loadingText: {
    marginTop: 10,
    color: '#777777',
  },

  listContent: {
    padding: 14,
    paddingBottom: 120,
    flexGrow: 1,
  },

  emptyArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },

  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#5c3d24',
    marginBottom: 8,
  },

  emptyText: {
    color: '#777777',
    textAlign: 'center',
    lineHeight: 21,
  },

  postCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 15,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#e1d4c4',
  },

  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },

  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#5c8a5c',
    justifyContent: 'center',
    alignItems: 'center',
  },

  avatarText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },

  postHeaderText: {
    flex: 1,
    marginLeft: 10,
  },

  userName: {
    color: '#5c3d24',
    fontSize: 16,
    fontWeight: 'bold',
  },

  postDate: {
    color: '#888888',
    fontSize: 12,
    marginTop: 2,
  },

  mineBadge: {
    color: '#5c8a5c',
    fontSize: 11,
    fontWeight: 'bold',
  },

  emotionArea: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    backgroundColor: '#f7f1e8',
    borderRadius: 8,
    padding: 9,
  },

  emotionText: {
    color: '#8B5E34',
    fontSize: 15,
    fontWeight: 'bold',
  },

  emotionScore: {
    color: '#777777',
    fontSize: 12,
  },

  postContent: {
    color: '#333333',
    fontSize: 16,
    lineHeight: 24,
  },

  postImage: {
    width: '100%',
    height: 230,
    borderRadius: 10,
    marginTop: 12,
    backgroundColor: '#eeeeee',
  },

  tagsArea: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
    gap: 8,
  },

  tagText: {
    color: '#5c8a5c',
    fontWeight: 'bold',
  },

  likeButton: {
    marginTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#eeeeee',
    paddingTop: 12,
  },

  likedButton: {
    backgroundColor: '#fff0f0',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingBottom: 10,
  },

  likeText: {
    color: '#777777',
    fontWeight: 'bold',
  },

  likedText: {
    color: '#b34242',
  },
});