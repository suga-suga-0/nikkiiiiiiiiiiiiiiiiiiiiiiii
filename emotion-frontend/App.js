import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  TextInput,
  Button,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
  Image,
  FlatList,
  RefreshControl,
  Modal,
} from 'react-native';

import { Calendar } from 'react-native-calendars';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
// グラフ描画用に導入
import Svg, { Polyline, Circle, Text as SvgText, Line } from 'react-native-svg';

function InitialRegisterScreen({ onComplete }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState('');
  const [interests, setInterests] = useState([]);
  const [profileImage, setProfileImage] = useState(null);

  const interestOptions = [
    '学校', '仕事', '友達', '家族', '恋愛', '趣味', '健康',
    '犬', '猫', '映画鑑賞', 'カフェ',
  ];

  const pickRegisterProfileImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert('権限が必要です', 'プロフィール画像を選ぶため、写真へのアクセスを許可してください。');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets?.[0]?.uri) {
      setProfileImage(result.assets[0].uri);
    }
  };

  const toggleInterest = (item) => {
    setInterests((current) =>
      current.includes(item)
        ? current.filter((interest) => interest !== item)
        : [...current, item]
    );
  };

  const nextStep = () => {
    if (currentStep === 0 && !email.trim()) {
      Alert.alert('入力エラー', 'ユーザーIDを入力してください。');
      return;
    }

    if (currentStep === 1) {
      if (password.length < 4) {
        Alert.alert('入力エラー', 'パスワードは4文字以上にしてください。');
        return;
      }
      if (password !== confirmPassword) {
        Alert.alert('入力エラー', '確認用パスワードが一致しません。');
        return;
      }
    }

    if (currentStep === 2 && !username.trim()) {
      Alert.alert('入力エラー', 'お名前を入力してください。');
      return;
    }

    setCurrentStep((step) => step + 1);
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep((step) => step - 1);
    }
  };

  const skipInterests = () => {
    setInterests([]);
    setCurrentStep(5);
  };

  const completeRegistration = () => {
    const trimmedEmail = email.trim();
    const trimmedUsername = username.trim();

    if (!trimmedEmail) {
      Alert.alert('入力エラー', 'ユーザーIDを入力してください');
      setCurrentStep(0);
      return;
    }

    if (password.length < 4 || password !== confirmPassword) {
      Alert.alert('入力エラー', 'パスワードを正しく入力してください');
      setCurrentStep(1);
      return;
    }

    if (!trimmedUsername) {
      Alert.alert('入力エラー', 'ユーザー名を入力してください');
      setCurrentStep(2);
      return;
    }

    onComplete({
      userId: trimmedEmail,
      password,
      userName: trimmedUsername,
      interests,
      profileImage,
    });
  };

  return (
    <View style={registerStyles.body}>
      <View style={registerStyles.container}>
        {currentStep === 0 && (
          <View style={registerStyles.stepBlock}>
            <Text style={registerStyles.heading}>ユーザーIDを入力してください</Text>
            <TextInput
              style={registerStyles.input}
              placeholder="example@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
            <View style={registerStyles.btnGroupSingle}>
              <TouchableOpacity style={registerStyles.btnNext} onPress={nextStep}>
                <Text style={registerStyles.btnNextText}>次へ</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {currentStep === 1 && (
          <View style={registerStyles.stepBlock}>
            <Text style={registerStyles.heading}>パスワードを設定してください</Text>
            <TextInput
              style={registerStyles.input}
              placeholder="4文字以上"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
            />
            <TextInput
              style={registerStyles.input}
              placeholder="確認のためもう一度入力"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
            />
            <TouchableOpacity onPress={() => setShowPassword((value) => !value)}>
              <Text style={registerStyles.passwordToggleText}>
                {showPassword ? 'パスワードを隠す' : 'パスワードを表示する'}
              </Text>
            </TouchableOpacity>
            <View style={registerStyles.btnGroup}>
              <TouchableOpacity style={registerStyles.btnBack} onPress={prevStep}>
                <Text style={registerStyles.btnBackText}>戻る</Text>
              </TouchableOpacity>
              <TouchableOpacity style={registerStyles.btnNext} onPress={nextStep}>
                <Text style={registerStyles.btnNextText}>次へ</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {currentStep === 2 && (
          <View style={registerStyles.stepBlock}>
            <Text style={registerStyles.heading}>お名前（ユーザー名）は？</Text>
            <TextInput
              style={registerStyles.input}
              placeholder="山田太郎"
              value={username}
              onChangeText={setUsername}
            />
            <View style={registerStyles.btnGroup}>
              <TouchableOpacity style={registerStyles.btnBack} onPress={prevStep}>
                <Text style={registerStyles.btnBackText}>戻る</Text>
              </TouchableOpacity>
              <TouchableOpacity style={registerStyles.btnNext} onPress={nextStep}>
                <Text style={registerStyles.btnNextText}>次へ</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {currentStep === 3 && (
          <View style={registerStyles.stepBlock}>
            <Text style={registerStyles.heading}>プロフィール画像を選んでください</Text>
            <Text style={registerStyles.interestHint}>
              SNSに表示する画像です。スマホ内の写真から選べます。あとでマイページから変更できます。
            </Text>

            {profileImage ? (
              <Image source={{ uri: profileImage }} style={registerStyles.profilePreview} />
            ) : (
              <View style={registerStyles.profilePlaceholder}>
                <Text style={registerStyles.profilePlaceholderText}>👤</Text>
              </View>
            )}

            <TouchableOpacity style={registerStyles.imageSelectButton} onPress={pickRegisterProfileImage}>
              <Text style={registerStyles.imageSelectButtonText}>スマホの画像を選ぶ</Text>
            </TouchableOpacity>

            <View style={registerStyles.btnGroup}>
              <TouchableOpacity style={registerStyles.btnBack} onPress={prevStep}>
                <Text style={registerStyles.btnBackText}>戻る</Text>
              </TouchableOpacity>
              <TouchableOpacity style={registerStyles.btnNext} onPress={nextStep}>
                <Text style={registerStyles.btnNextText}>次へ</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {currentStep === 4 && (
          <ScrollView
            style={registerStyles.interestScroll}
            contentContainerStyle={registerStyles.stepBlock}
            showsVerticalScrollIndicator={false}
          >
            <Text style={registerStyles.heading}>興味のあるジャンルを選んでください</Text>
            <Text style={registerStyles.interestHint}>
              選んだジャンルの投稿がSNSで上に表示されやすくなります。複数選択できます。
            </Text>

            <View style={registerStyles.selectorGroup}>
              {interestOptions.map((item) => {
                const selected = interests.includes(item);
                return (
                  <TouchableOpacity
                    key={item}
                    style={[registerStyles.selectButton, selected && registerStyles.selectButtonActive]}
                    onPress={() => toggleInterest(item)}
                  >
                    <Text style={[registerStyles.selectButtonText, selected && registerStyles.selectButtonTextActive]}>
                      {selected ? '■ ' : '□ '} {item}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity style={registerStyles.skipButton} onPress={skipInterests}>
              <Text style={registerStyles.skipButtonText}>今回はスキップする</Text>
            </TouchableOpacity>

            <View style={registerStyles.btnGroup}>
              <TouchableOpacity style={registerStyles.btnBack} onPress={prevStep}>
                <Text style={registerStyles.btnBackText}>戻る</Text>
              </TouchableOpacity>
              <TouchableOpacity style={registerStyles.btnNext} onPress={nextStep}>
                <Text style={registerStyles.btnNextText}>次へ</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        )}

        {currentStep === 5 && (
          <View style={registerStyles.stepBlock}>
            <Text style={registerStyles.successHeading}>設定が完了しました！</Text>
            <Text style={registerStyles.successDescription}>
              準備が整いました。{"\n"}アプリを始めましょう。
            </Text>
            <View style={registerStyles.btnGroupSingle}>
              <TouchableOpacity style={registerStyles.btnNext} onPress={completeRegistration}>
                <Text style={registerStyles.btnNextText}>アプリを開く</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

const registerStyles = StyleSheet.create({
  body: {
    flex: 1,
    backgroundColor: '#f4f7f5',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    backgroundColor: 'white',
    padding: 35,
    borderRadius: 20,
    width: '100%',
    maxWidth: 360,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 5,
  },
  stepBlock: {
    alignItems: 'center',
    width: '100%',
  },
  heading: {
    color: '#5a7f6b',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 25,
    textAlign: 'center',
    lineHeight: 24,
  },
  input: {
    width: '90%',
    padding: 12,
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderRadius: 10,
    fontSize: 16,
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  /* 改善したセレクターボタン */
  pickerSelector: {
    width: '90%',
    padding: 15,
    borderWidth: 2,
    borderColor: '#8cb89f',
    backgroundColor: '#f0f7f3',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },
  pickerSelectorText: {
    fontSize: 16,
    color: '#5a7f6b',
    fontWeight: 'bold',
  },
  selectorGroup: {
    width: '80%',
    marginBottom: 15,
    gap: 10,
  },
  selectButton: {
    padding: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 10,
    backgroundColor: '#fafafa',
  },
  selectButtonActive: {
    borderColor: '#8cb89f',
    backgroundColor: '#f0f7f3',
  },
  selectButtonText: {
    fontSize: 16,
    color: '#555',
  },
  selectButtonTextActive: {
    color: '#5a7f6b',
    fontWeight: 'bold',
  },
  btnGroup: {
    marginTop: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 10,
  },
  btnGroupSingle: {
    marginTop: 20,
    width: '100%',
    alignItems: 'center',
  },
  btnNext: {
    backgroundColor: '#8cb89f',
    paddingVertical: 10,
    paddingHorizontal: 25,
    borderRadius: 25,
  },
  btnNextText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  btnBack: {
    backgroundColor: '#e0e0e0',
    paddingVertical: 10,
    paddingHorizontal: 25,
    borderRadius: 25,
  },
  btnBackText: {
    color: '#666',
    fontSize: 16,
  },
  /* 成功画面用のスタイル */
  successHeading: {
    color: '#5a7f6b',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  successDescription: {
    fontSize: 15,
    color: '#555',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 20,
  },
  /* モーダル表示用のスタイル */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    width: '85%',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#5a7f6b',
    marginBottom: 15,
  },
  modalCloseButton: {
    marginTop: 20,
    backgroundColor: '#8cb89f',
    paddingVertical: 10,
    paddingHorizontal: 40,
    borderRadius: 20,
  },
  modalCloseButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  /* 生年月日選択ホイールのスタイル */
  wheelContainer: {
    flexDirection: 'row',
    height: 180,
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 10,
  },
  wheelColumn: {
    flex: 1,
    alignItems: 'center',
  },
  wheelLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#8cb89f',
    marginBottom: 5,
  },
  wheelScroll: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
  },
  wheelText: {
    fontSize: 16,
    paddingVertical: 10,
    textAlign: 'center',
    color: '#888',
  },
  wheelTextActive: {
    color: '#5a7f6b',
    fontWeight: 'bold',
    backgroundColor: '#f0f7f3',
  },
  /* 都道府県リストのスタイル */
  prefItem: {
    width: 250,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  prefItemActive: {
    backgroundColor: '#f0f7f3',
  },
  prefItemText: {
    fontSize: 16,
    color: '#555',
  },
  prefItemTextActive: {
    color: '#5a7f6b',
    fontWeight: 'bold',
  },
  passwordToggleText: {
    color: '#5a7f6b',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 4,
  },
  interestScroll: {
    width: '100%',
    maxHeight: 520,
  },
  skipButton: {
    marginTop: 4,
    paddingVertical: 10,
    paddingHorizontal: 18,
  },
  skipButtonText: {
    color: '#777',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  interestHint: {
    color: '#777',
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: -12,
    marginBottom: 18,
  },
  profilePreview: {
    width: 140,
    height: 140,
    borderRadius: 70,
    marginBottom: 18,
  },
  profilePlaceholder: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#eef3f0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  profilePlaceholderText: {
    fontSize: 58,
  },
  imageSelectButton: {
    backgroundColor: '#5a7f6b',
    paddingVertical: 11,
    paddingHorizontal: 22,
    borderRadius: 22,
  },
  imageSelectButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 'bold',
  },
});

const API_BASE_URL = 'http://192.168.42.197:8000';
const SCREEN_WIDTH = Dimensions.get('window').width;

export default function App() {
  // 現在表示している画面 ('diary' | 'analytics' | 'mypage')
  const [currentScreen, setCurrentScreen] = useState('diary');

  // マイページ
  const [userName, setUserName] = useState('ユーザー');
  const [editingUserName, setEditingUserName] = useState(false);
  const [userNameInput, setUserNameInput] = useState('');

  // 日記をユーザーごとに分けるためのID
  const [userId, setUserId] = useState('');
  const [userIdInput, setUserIdInput] = useState('');
  const [editingUserId, setEditingUserId] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [settingPassword, setSettingPassword] = useState(false);
  
  // これまでに保存された全日記件数
  const [diaryCount, setDiaryCount] = useState(0);
  const [isLoadingDiaryCount, setIsLoadingDiaryCount] = useState(false);

  // 日記入力
  const [selectedDate, setSelectedDate] = useState('');
  const [diaryText, setDiaryText] = useState('');

  // 選択した感情
  const [selectedEmotion, setSelectedEmotion] = useState(null);

  // 選択したタグ
  const [selectedTags, setSelectedTags] = useState([]);
  const [isPublic, setIsPublic] = useState(false);
  // 日記に添付する画像
  const [selectedImage, setSelectedImage] = useState(null);

  // 選択した日付の日記一覧
  const [diaries, setDiaries] = useState([]);
  const [isLoadingDiaries, setIsLoadingDiaries] = useState(false);

  // 削除中の日記ID
  const [deletingDiaryId, setDeletingDiaryId] = useState(null);

  // 振り返り（分析）データ用のステート
  const [weeklyData, setWeeklyData] = useState([]);
  const [weeklyAverage, setWeeklyAverage] = useState(0);
  const [weekStartDate, setWeekStartDate] = useState('');
  const [weekEndDate, setWeekEndDate] = useState('');
  const [isLoadingAnalytics, setIsLoadingAnalytics] = useState(false);
  const [tagRanking, setTagRanking] = useState([]);
  const [emotionDistribution, setEmotionDistribution] = useState([]);
  const [totalEmotionsCount, setTotalEmotionsCount] = useState(0);

  // チュートリアル
  const [isLoading, setIsLoading] = useState(true);
  const [showTutorial, setShowTutorial] = useState(false);
  const [tutorialPage, setTutorialPage] = useState(0);
  const [isReplayRegistration, setIsReplayRegistration] = useState(false);

  // SNS画面
  const [snsPosts, setSnsPosts] = useState([]);
  const [snsSearchQuery, setSnsSearchQuery] = useState('');
  const [isLoadingSns, setIsLoadingSns] = useState(false);
  const [userInterests, setUserInterests] = useState([]);
  const [editingInterests, setEditingInterests] = useState(false);
  const [interestDraft, setInterestDraft] = useState([]);
  const [profileImageUri, setProfileImageUri] = useState(null);
  const [isUploadingProfileImage, setIsUploadingProfileImage] = useState(false);

  const emotions = [
    {
      image: require('./assets/anger.png'),
      emoji: '😡',
      label: '怒り',
      score: 1,
      color: '#e57373',
    },
    {
      image: require('./assets/cry.png'),
      emoji: '😢',
      label: '悲しみ',
      score: 2,
      color: '#64b5f6',
    },
    {
      image: require('./assets/normal.png'),
      emoji: '😐',
      label: '普通',
      score: 3,
      color: '#ffb74d',
    },
    {
      image: require('./assets/enjoy.png'),
      emoji: '😆',
      label: '楽しい',
      score: 4,
      color: '#81c784',
    },
    {
      image: require('./assets/Happy.png'),
      emoji: '😊',
      label: '喜び・うれしい',
      score: 5,
      color: '#ba68c8',
    },
  ];

  const tagOptions = [
    '学校', '仕事', '友達', '家族', '恋愛', '趣味', '健康',
    '犬', '猫', '映画鑑賞', 'カフェ',
  ];

  const interestOptions = [...tagOptions];

  const toggleInterestDraft = (tag) => {
    setInterestDraft((current) =>
      current.includes(tag)
        ? current.filter((item) => item !== tag)
        : [...current, tag]
    );
  };

  const startInterestEdit = () => {
    setInterestDraft([...userInterests]);
    setEditingInterests(true);
  };

  const cancelInterestEdit = () => {
    setInterestDraft([...userInterests]);
    setEditingInterests(false);
  };

  const saveInterests = async () => {
    try {
      await AsyncStorage.setItem('userInterests', JSON.stringify(interestDraft));
      setUserInterests([...interestDraft]);
      setEditingInterests(false);
      Alert.alert('保存完了', '興味のあるジャンルを更新しました。');
    } catch (error) {
      Alert.alert('保存エラー', '興味のあるジャンルを保存できませんでした。');
    }
  };

  const getProfileImageUri = (value) => {
    if (!value) return null;
    return value.startsWith('http') ? value : `${API_BASE_URL}${value}`;
  };

  const uploadProfileImage = async (targetUserId, imageUri) => {
    if (!targetUserId || !imageUri) return null;

    const formData = new FormData();
    const fileName = imageUri.split('/').pop() || `profile_${Date.now()}.jpg`;
    const extension = fileName.split('.').pop()?.toLowerCase();
    const mimeType = extension === 'png' ? 'image/png' : 'image/jpeg';

    formData.append('user_id', targetUserId);
    formData.append('profile_image', {
      uri: imageUri,
      name: fileName,
      type: mimeType,
    });

    const response = await fetch(`${API_BASE_URL}/api/user/profile-image/`, {
      method: 'POST',
      body: formData,
    });

    const responseText = await response.text();
    let data = {};
    try {
      data = responseText ? JSON.parse(responseText) : {};
    } catch (error) {
      throw new Error('プロフィール画像登録時にDjangoから不正な応答が返されました');
    }

    if (!response.ok) {
      throw new Error(data.error || 'プロフィール画像を保存できませんでした');
    }

    return data.profile_image_url || null;
  };

  const pickAndSaveProfileImage = async () => {
    if (!userId) {
      Alert.alert('ユーザーIDエラー', '先にユーザーIDを設定してください。');
      return;
    }

    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('権限が必要です', 'プロフィール画像を選ぶため、写真へのアクセスを許可してください。');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (result.canceled || !result.assets?.[0]?.uri) return;

    setIsUploadingProfileImage(true);
    try {
      const savedUrl = await uploadProfileImage(userId, result.assets[0].uri);
      const nextUri = savedUrl || result.assets[0].uri;
      setProfileImageUri(nextUri);
      await AsyncStorage.setItem('profileImageUri', nextUri);
      await fetchSnsPosts();
      Alert.alert('変更完了', 'プロフィール画像を変更しました。');
    } catch (error) {
      Alert.alert('変更失敗', error.message || 'プロフィール画像を変更できませんでした。');
    } finally {
      setIsUploadingProfileImage(false);
    }
  };

  // 初期設定が完了したときに呼び出す処理
  const handleRegisterComplete = async (registerData) => {
    try {
      const newUserId = registerData.userId.trim();
      const newUserName = registerData.userName?.trim() || 'ユーザー';
      const interests = Array.isArray(registerData.interests) ? registerData.interests : [];

      const passwordResponse = await fetch(`${API_BASE_URL}/api/user/set-password/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: newUserId,
          user_name: newUserName,
          password: registerData.password,
        }),
      });

      const passwordText = await passwordResponse.text();
      let passwordData = {};
      try {
        passwordData = passwordText ? JSON.parse(passwordText) : {};
      } catch (error) {
        throw new Error('パスワード登録時にDjangoから不正な応答が返されました');
      }

      if (!passwordResponse.ok) {
        throw new Error(passwordData.error || 'パスワードを登録できませんでした');
      }

      let savedProfileImageUrl = null;
      if (registerData.profileImage) {
        savedProfileImageUrl = await uploadProfileImage(newUserId, registerData.profileImage);
      }

      await AsyncStorage.multiSet([
        ['userId', newUserId],
        ['userName', newUserName],
        ['userInterests', JSON.stringify(interests)],
        ['initialRegisterCompleted', 'true'],
        ['profileImageUri', savedProfileImageUrl || registerData.profileImage || ''],
      ]);

      setUserId(newUserId);
      setUserIdInput(newUserId);
      setUserName(newUserName);
      setUserNameInput(newUserName);
      setUserInterests(interests);
      setProfileImageUri(savedProfileImageUrl || registerData.profileImage || null);

      if (isReplayRegistration) {
        // マイページから再登録した場合はチュートリアルを表示しない
        setShowTutorial(false);
        setCurrentScreen('mypage');
        setIsReplayRegistration(false);
      } else {
        // 本当の初回登録の場合だけチュートリアルを表示する
        setShowTutorial(true);
        setTutorialPage(0);
        setCurrentScreen('diary');
      }
    } catch (error) {
      console.log('ユーザー情報保存エラー:', error);
      Alert.alert('登録エラー', error.message || 'ユーザー情報を保存できませんでした');
    }
  };


  // マイページから初回登録画面を再表示する
  const replayInitialRegister = () => {
    Alert.alert(
      '初回登録画面を表示しますか？',
      '登録を完了すると、ユーザーIDやユーザー名が新しい入力内容に更新されます。',
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '表示する',
          onPress: () => {
            setEditingUserId(false);
            setEditingUserName(false);
            setSettingPassword(false);
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
            setIsReplayRegistration(true);
            setShowTutorial(false);
            setCurrentScreen('register');
          },
        },
      ]
    );
  };

  const tutorialPages = [
    {
      icon: '📖',
      title: 'ようこそ！',
      description: 'このアプリでは、毎日の出来事や感情を記録して、自分の気持ちの変化を振り返ることができます。',
    },
    {
      icon: '✏️',
      title: '日記を書いてみましょう',
      description: '今日あった出来事や、そのとき感じた気持ちを自由に入力してください。',
    },
    {
      icon: '🏷️',
      title: 'タグと感情を選択しましょう',
      description: '日記には、内容に合ったタグや、その日の感情を選択して記録できます。',
    },
    {
      icon: '📊',
      title: '気持ちの変化を振り返ろう',
      description: '振り返り画面では、直近1週間の感情スコアが折れ線グラフで視覚的にわかり、自分の心の状態を分析できます。',
    },
    {
      icon: '👤',
      title: 'マイページ',
      description: 'マイページでは、ユーザー名の変更や日記件数の確認、チュートリアルの再表示ができます。',
    },
  ];

  // 公開SNS投稿を取得
  const fetchSnsPosts = async () => {
    if (!userId) {
      setSnsPosts([]);
      return;
    }

    setIsLoadingSns(true);

    try {
      const interestQuery = encodeURIComponent(userInterests.join(','));
      const url = `${API_BASE_URL}/api/sns-timeline/?user_id=${encodeURIComponent(userId)}&interests=${interestQuery}`;
      const response = await fetch(url);
      const responseText = await response.text();

      let data = {};
      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        throw new Error(`DjangoからJSON以外の応答が返されました。状態コード: ${response.status}`);
      }

      if (!response.ok) {
        throw new Error(data.error || 'SNS投稿を取得できませんでした');
      }

      const receivedPosts = Array.isArray(data) ? data : data.posts || [];
      const preferredTags = userInterests.map((tag) => tag.toLowerCase());

      const rankedPosts = receivedPosts
        .map((post, originalIndex) => {
          const postTags = String(post.tags || '')
            .split(',')
            .map((tag) => tag.trim().toLowerCase())
            .filter(Boolean);
          const recommendationScore = preferredTags.filter((tag) => postTags.includes(tag)).length;
          return { ...post, recommendationScore, originalIndex };
        })
        .sort((a, b) => {
          if (b.recommendationScore !== a.recommendationScore) {
            return b.recommendationScore - a.recommendationScore;
          }
          return a.originalIndex - b.originalIndex;
        });

      setSnsPosts(rankedPosts);
    } catch (error) {
      console.log('SNS取得エラー:', error);
      Alert.alert('通信エラー', error.message || String(error));
    } finally {
      setIsLoadingSns(false);
    }
  };

  // いいねを付ける・解除する
  const toggleSnsLike = async (diaryId) => {
    if (!userId) {
      Alert.alert('ユーザーIDエラー', 'いいねするにはユーザーIDが必要です');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/toggle-like/${diaryId}/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: userId,
        }),
      });

      const responseText = await response.text();
      let data = {};

      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        throw new Error(`DjangoからJSON以外の応答が返されました。状態コード: ${response.status}`);
      }

      if (!response.ok) {
        throw new Error(data.error || 'いいねを変更できませんでした');
      }

      setSnsPosts((currentPosts) =>
        currentPosts.map((post) =>
          post.id === diaryId
            ? {
                ...post,
                likes: Number(data.current_likes) || 0,
                liked_by_me: Boolean(data.liked),
              }
            : post
        )
      );
    } catch (error) {
      console.log('いいねエラー:', error);
      Alert.alert('いいね失敗', error.message || String(error));
    }
  };

  const getSnsImageUri = (post) => {
    if (!post.image_url) return null;
    return post.image_url.startsWith('http')
      ? post.image_url
      : `${API_BASE_URL}${post.image_url}`;
  };

  const cleanSnsQuery = snsSearchQuery
    .trim()
    .replace(/[#＃]/g, '')
    .toLowerCase();

  const filteredSnsPosts = snsPosts.filter((post) => {
    if (!cleanSnsQuery) return true;

    const tags = String(post.tags || '').toLowerCase();
    const content = String(post.content || '').toLowerCase();
    const name = String(post.user_name || '').toLowerCase();

    return (
      tags.includes(cleanSnsQuery) ||
      content.includes(cleanSnsQuery) ||
      name.includes(cleanSnsQuery)
    );
  });

  useEffect(() => {
    initializeApp();
  }, []);

  // 画面遷移時のデータ読み込み
  useEffect(() => {
    if (currentScreen === 'mypage') {
      fetchDiaryCount();
    } else if (currentScreen === 'analytics') {
      fetchWeeklyAnalytics();
    } else if (currentScreen === 'sns') {
      fetchSnsPosts();
    }
  }, [currentScreen, userId, userInterests]);

  // アプリ起動時の初期処理
  const initializeApp = async () => {
    try {
      const tutorialCompleted = await AsyncStorage.getItem('tutorialCompleted');
      const savedUserName = await AsyncStorage.getItem('userName');
      const savedUserId = await AsyncStorage.getItem('userId');
      const savedUserInterests = await AsyncStorage.getItem('userInterests');
      const savedProfileImageUri = await AsyncStorage.getItem('profileImageUri');
      if (savedUserId) {
        setUserId(savedUserId);
        setUserIdInput(savedUserId);

        if (tutorialCompleted === null) {
          setShowTutorial(true);
        }
      } else {
        // 初回起動時は先にユーザー登録画面を表示する
        setIsReplayRegistration(false);
        setCurrentScreen('register');
        setShowTutorial(false);
      }
      if (savedUserInterests) {
        try {
          const parsedInterests = JSON.parse(savedUserInterests);
          setUserInterests(Array.isArray(parsedInterests) ? parsedInterests : []);
        } catch (error) {
          setUserInterests([]);
        }
      }
      if (savedProfileImageUri) {
        setProfileImageUri(savedProfileImageUri);
      }
      if (savedUserName) {
        setUserName(savedUserName);
        setUserNameInput(savedUserName);
      } else {
        setUserNameInput('ユーザー');
      }
    } catch (error) {
      console.log('初期設定の確認エラー:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getMonToSunPeriod = () => {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const distanceToMon = dayOfWeek === 0 ? 6 : dayOfWeek - 1;

    const monday = new Date(now);
    monday.setDate(now.getDate() - distanceToMon);
    monday.setHours(0, 0, 0, 0);

    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    sunday.setHours(23, 59, 59, 999);

    const formatDate = (date) => {
      const yyyy = date.getFullYear();
      const mm = String(date.getMonth() + 1).padStart(2, '0');
      const dd = String(date.getDate()).padStart(2, '0');
      return `${yyyy}/${mm}/${dd}`;
    };

    return {
      startStr: `${formatDate(monday)} 00:00`,
      endStr: `${formatDate(sunday)} 23:59`,
    };
  };

  const resetAnalytics = () => {
    setWeeklyData([]);
    setWeeklyAverage(0);
    setTagRanking([]);
    setEmotionDistribution([]);
    setTotalEmotionsCount(0);
  };

  const formatBackendDate = (dateText, endOfDay = false) => {
    if (!dateText) return '';

    const normalized = String(dateText).replace(/-/g, '/');
    return `${normalized} ${endOfDay ? '23:59' : '00:00'}`;
  };

  const processAnalyticsDetails = (rawDiaries) => {
    const diaryList = Array.isArray(rawDiaries) ? rawDiaries : [];

    const tagCounts = {};
    const emotionCounts = {
      怒り: 0,
      悲しみ: 0,
      普通: 0,
      楽しい: 0,
      '喜び・うれしい': 0,
    };

    diaryList.forEach((diary) => {
      // Djangoでは通常「学校,友達」の文字列だが、配列でも処理できるようにする
      const tags = Array.isArray(diary.tags)
        ? diary.tags
        : String(diary.tags || '').split(/[,、，]/);

      tags
        .map((tag) => String(tag).trim())
        .filter(Boolean)
        .forEach((tag) => {
          tagCounts[tag] = (tagCounts[tag] || 0) + 1;
        });

      const emotionName = String(diary.emotion || '').trim();
      if (Object.prototype.hasOwnProperty.call(emotionCounts, emotionName)) {
        emotionCounts[emotionName] += 1;
      }
    });

    const totalCount = Object.values(emotionCounts).reduce(
      (sum, count) => sum + count,
      0
    );

    const ranking = Object.entries(tagCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => {
        if (b.count !== a.count) return b.count - a.count;
        return a.name.localeCompare(b.name, 'ja');
      });

    const distribution = emotions.map((emotion) => {
      const count = emotionCounts[emotion.label] || 0;
      return {
        ...emotion,
        count,
        percentage: totalCount > 0 ? (count / totalCount) * 100 : 0,
      };
    });

    setTotalEmotionsCount(totalCount);
    setTagRanking(ranking);
    setEmotionDistribution(distribution);
  };

  // 振り返りデータ（今週の月曜日〜日曜日）を取得
  const fetchWeeklyAnalytics = async () => {
    const localPeriod = getMonToSunPeriod();
    setWeekStartDate(localPeriod.startStr);
    setWeekEndDate(localPeriod.endStr);

    if (!userId) {
      resetAnalytics();
      return;
    }

    setIsLoadingAnalytics(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/weekly-analytics/?user_id=${encodeURIComponent(userId)}`
      );

      const responseText = await response.text();
      let data = {};

      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        throw new Error(`分析APIの返却値がJSONではありません: ${responseText.slice(0, 120)}`);
      }

      if (!response.ok) {
        throw new Error(data.error || `分析データの取得に失敗しました（${response.status}）`);
      }

      const weeklyList = Array.isArray(data.weekly_data)
        ? data.weekly_data.map((item) => ({
            date: item.date,
            score:
              item.score === null || item.score === undefined
                ? null
                : Number(item.score),
          }))
        : [];

      const rawDiaries = Array.isArray(data.raw_diaries)
        ? data.raw_diaries
        : [];

      setWeeklyData(weeklyList);
      setWeeklyAverage(
        Number.isFinite(Number(data.average_score))
          ? Number(data.average_score)
          : 0
      );

      if (data.week_start) {
        setWeekStartDate(formatBackendDate(data.week_start, false));
      }
      if (data.week_end) {
        setWeekEndDate(formatBackendDate(data.week_end, true));
      }

      processAnalyticsDetails(rawDiaries);

      console.log('週間分析取得成功:', {
        weeklyDataCount: weeklyList.length,
        rawDiariesCount: rawDiaries.length,
        averageScore: data.average_score,
      });
    } catch (error) {
      console.log('分析データ取得エラー:', error);
      resetAnalytics();
      Alert.alert(
        '通信エラー',
        error?.message ||
          '振り返りデータを取得できませんでした。Djangoを再起動して確認してください。'
      );
    } finally {
      setIsLoadingAnalytics(false);
    }
  };

  // 全日記件数を取得
  const fetchDiaryCount = async () => {
    if (!userId) {
      setDiaryCount(0);
      return;
    }

    setIsLoadingDiaryCount(true);
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/get-diary-count/?user_id=${encodeURIComponent(userId)}`
      );
      const data = await response.json();

      if (response.ok) {
        setDiaryCount(Number(data.count) || 0);
      } else {
        setDiaryCount(0);
        Alert.alert('取得失敗', data.error || '日記件数を取得できませんでした');
      }
    } catch (error) {
      console.log('日記件数取得エラー:', error);
      Alert.alert(
        '通信エラー',
        '日記件数を取得できませんでした。\nDjangoが起動しているか確認してください。'
      );
    } finally {
      setIsLoadingDiaryCount(false);
    }
  };

  const goToNextPage = () => {
    if (tutorialPage < tutorialPages.length - 1) {
      setTutorialPage((currentPage) => currentPage + 1);
    }
  };

  const goToPreviousPage = () => {
    if (tutorialPage > 0) {
      setTutorialPage((currentPage) => currentPage - 1);
    }
  };

  const finishTutorial = async () => {
    try {
      await AsyncStorage.setItem('tutorialCompleted', 'true');
      setShowTutorial(false);
      setTutorialPage(0);
    } catch (error) {
      Alert.alert('エラー', 'チュートリアルの終了情報を保存できませんでした');
    }
  };

  const replayTutorial = () => {
    setTutorialPage(0);
    setShowTutorial(true);
  };

  const saveUserName = async () => {
    const trimmedName = userNameInput.trim();
    if (!trimmedName) {
      Alert.alert('入力エラー', 'ユーザー名を入力してください');
      return;
    }
    try {
      await AsyncStorage.setItem('userName', trimmedName);
      setUserName(trimmedName);
      setUserNameInput(trimmedName);
      setEditingUserName(false);
      Alert.alert('保存しました', 'ユーザー名を変更しました');
    } catch (error) {
      Alert.alert('保存エラー', 'ユーザー名を保存できませんでした');
    }
  };

  const cancelUserNameEdit = () => {
    setUserNameInput(userName);
    setEditingUserName(false);
  };

  // ユーザーID変更用パスワードをDjangoに設定
  const saveUserPassword = async () => {
    if (!userId) {
      Alert.alert('入力エラー', 'ユーザーIDが設定されていません');
      return;
    }

    if (newPassword.length < 4) {
      Alert.alert('入力エラー', 'パスワードは4文字以上にしてください');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('入力エラー', '確認用パスワードが一致しません');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/user/set-password/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: userId,
          password: newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        Alert.alert('設定失敗', data.error || 'パスワードを設定できませんでした');
        return;
      }

      setNewPassword('');
      setConfirmPassword('');
      setSettingPassword(false);
      Alert.alert('設定完了', data.message || 'パスワードを設定しました');
    } catch (error) {
      Alert.alert('通信エラー', 'パスワードを設定できませんでした。\n' + error.toString());
    }
  };

  // パスワードを確認してユーザーIDを変更
  const saveUserId = async () => {
    const trimmedUserId = userIdInput.trim();

    if (!trimmedUserId) {
      Alert.alert('入力エラー', '新しいユーザーIDを入力してください');
      return;
    }

    if (!currentPassword) {
      Alert.alert('入力エラー', '変更用パスワードを入力してください');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/user/change-id/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          current_user_id: userId,
          new_user_id: trimmedUserId,
          password: currentPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        Alert.alert('変更失敗', data.error || 'ユーザーIDを変更できませんでした');
        return;
      }

      const changedUserId = data.user_id || trimmedUserId;
      await AsyncStorage.setItem('userId', changedUserId);
      setUserId(changedUserId);
      setUserIdInput(changedUserId);
      setCurrentPassword('');
      setEditingUserId(false);
      setDiaries([]);
      setDiaryCount(0);
      setWeeklyData([]);
      setWeeklyAverage(0);
      Alert.alert('変更完了', data.message || 'ユーザーIDを変更しました');
    } catch (error) {
      Alert.alert('通信エラー', 'ユーザーIDを変更できませんでした。\n' + error.toString());
    }
  };

  const cancelUserIdEdit = () => {
    setUserIdInput(userId);
    setCurrentPassword('');
    setEditingUserId(false);
  };

  // スマホの写真フォルダから画像を選択
  const pickImage = async () => {
    try {
      const permissionResult =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissionResult.granted) {
        Alert.alert(
          '権限が必要です',
          '画像を選択するには写真へのアクセスを許可してください'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.7,
      });

      if (!result.canceled && result.assets?.length > 0) {
        setSelectedImage(result.assets[0]);
      }
    } catch (error) {
      console.log('画像選択エラー:', error);
      Alert.alert('画像選択エラー', '画像を選択できませんでした');
    }
  };

  const removeSelectedImage = () => {
    setSelectedImage(null);
  };

  const toggleTag = (tag) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((selectedTag) => selectedTag !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const fetchDiaries = async (date) => {
    if (!date || !userId) {
      setDiaries([]);
      return;
    }

    setIsLoadingDiaries(true);
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/get-diaries/?date=${encodeURIComponent(date)}&user_id=${encodeURIComponent(userId)}`
      );
      const data = await response.json();

      if (response.ok) {
        setDiaries(data.diaries || []);
      } else {
        setDiaries([]);
        Alert.alert('取得失敗', data.error || JSON.stringify(data));
      }
    } catch (error) {
      console.log('日記取得エラー:', error);
      setDiaries([]);
      Alert.alert('通信エラー', '日記を取得できませんでした。\n' + error.toString());
    } finally {
      setIsLoadingDiaries(false);
    }
  };

  const handleDayPress = (day) => {
    const pressedDate = day.dateString;
    setSelectedDate(pressedDate);
    setDiaryText('');
    setSelectedEmotion(null);
    setSelectedTags([]);
    setSelectedImage(null);
    setIsPublic(false);
    setDiaries([]);
    fetchDiaries(pressedDate);
  };

  const saveDiary = async () => {
    if (!userId) {
      Alert.alert('ユーザーIDエラー', 'ユーザーIDが設定されていません');
      return;
    }
    if (!selectedDate) {
      Alert.alert('エラー', '日付を選んでください');
      return;
    }
    if (!selectedEmotion) {
      Alert.alert('エラー', '感情を選択してください');
      return;
    }
    if (!diaryText.trim()) {
      Alert.alert('エラー', '日記を入力してください');
      return;
    }

    try {
      const formData = new FormData();

      formData.append('user_id', userId);
      formData.append('date', selectedDate);
      formData.append('emotion', selectedEmotion.label);
      formData.append('emotion_emoji', selectedEmotion.emoji);
      formData.append('emotion_score', String(selectedEmotion.score));
      formData.append('content', diaryText.trim());
      formData.append('tags', selectedTags.join(','));
      formData.append('is_public', isPublic ? 'true' : 'false');
      formData.append('user_name', userName);

      if (selectedImage?.uri) {
        const fallbackName = `diary_${Date.now()}.jpg`;

        formData.append('image', {
          uri: selectedImage.uri,
          name: selectedImage.fileName || fallbackName,
          type: selectedImage.mimeType || 'image/jpeg',
        });
      }

      const response = await fetch(`${API_BASE_URL}/api/save-diary/`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert('保存しました', '日記を保存しました');
        setDiaryText('');
        setSelectedEmotion(null);
        setSelectedTags([]);
        setSelectedImage(null);
        setIsPublic(false);
        await fetchDiaries(selectedDate);
        await fetchDiaryCount();
      } else {
        Alert.alert('保存失敗', data.error || JSON.stringify(data));
      }
    } catch (error) {
      Alert.alert('通信エラー', error.toString());
    }
  };

  const deleteDiary = async (diaryId) => {
    if (!diaryId) {
      Alert.alert('削除エラー', '日記IDが見つかりません');
      return;
    }
    setDeletingDiaryId(diaryId);
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/delete-diary/${diaryId}/?user_id=${encodeURIComponent(userId)}`,
        {
          method: 'DELETE',
        }
      );
      const data = await response.json();

      if (response.ok) {
        Alert.alert('削除しました', '日記を削除しました');
        setDiaries((currentDiaries) => currentDiaries.filter((diary) => diary.id !== diaryId));
        await fetchDiaries(selectedDate);
        await fetchDiaryCount();
      } else {
        Alert.alert('削除失敗', data.error || JSON.stringify(data));
      }
    } catch (error) {
      Alert.alert('通信エラー', '日記を削除できませんでした。\n' + error.toString());
    } finally {
      setDeletingDiaryId(null);
    }
  };

  const confirmDeleteDiary = (diaryId) => {
    Alert.alert('日記を削除しますか？', '削除した日記は元に戻せません。', [
      { text: 'キャンセル', style: 'cancel' },
      { text: '削除', style: 'destructive', onPress: () => deleteDiary(diaryId) },
    ]);
  };

  // 現在のユーザーの日記をすべて削除
  const deleteAllDiaries = async () => {
    if (!userId) {
      Alert.alert('ユーザーIDエラー', 'ユーザーIDが設定されていません');
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/delete-all-diaries/?user_id=${encodeURIComponent(userId)}`,
        {
          method: 'DELETE',
        }
      );

      const data = await response.json();

      if (response.ok) {
        setDiaries([]);
        setDiaryCount(0);
        setWeeklyData([]);
        setWeeklyAverage(0);

        Alert.alert(
          '削除しました',
          `${Number(data.deleted_count) || 0}件の日記を削除しました`
        );
      } else {
        Alert.alert(
          '削除失敗',
          data.error || 'すべての日記を削除できませんでした'
        );
      }
    } catch (error) {
      Alert.alert(
        '通信エラー',
        'すべての日記を削除できませんでした。\n' + error.toString()
      );
    }
  };

  const confirmDeleteAllDiaries = () => {
    Alert.alert(
      'すべての日記を削除しますか？',
      '現在のユーザーIDで保存した日記がすべて削除されます。削除後は元に戻せません。',
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: 'すべて削除',
          style: 'destructive',
          onPress: deleteAllDiaries,
        },
      ]
    );
  };

  // 起動準備中
  if (isLoading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" />

        <Text style={styles.loadingText}>
          読み込み中...
        </Text>
      </SafeAreaView>
    );
  }

  // ★★★ ここに以下の3行をそのまま挿入（コピペ）してください ★★★
  if (currentScreen === 'register') {
    return <InitialRegisterScreen onComplete={handleRegisterComplete} />;
  }
  // ★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★

  // 自作のSVG折れ線グラフコンポーネント
  const renderWeeklyLineChart = () => {
    if (!weeklyData || weeklyData.length === 0) {
      return (
        <View style={styles.noDataContainer}>
          <Text style={styles.noDataText}>今週の日記データがまだありません</Text>
        </View>
      );
    }

    const chartHeight = 180;
    const chartWidth = SCREEN_WIDTH - 80;
    const paddingLeft = 30;
    const paddingRight = 15;
    const paddingTop = 20;
    const paddingBottom = 25;
    const graphWidth = chartWidth - paddingLeft - paddingRight;
    const graphHeight = chartHeight - paddingTop - paddingBottom;

    const getX = (index) =>
      weeklyData.length <= 1
        ? paddingLeft + graphWidth / 2
        : paddingLeft + (index / (weeklyData.length - 1)) * graphWidth;

    const getY = (score) =>
      paddingTop + graphHeight - ((score - 1) / 4) * graphHeight;

    const validPoints = weeklyData
      .map((item, index) => {
        const score = Number(item.score);
        if (!Number.isFinite(score) || score < 1) return null;
        return `${getX(index)},${getY(score)}`;
      })
      .filter(Boolean)
      .join(' ');

    return (
      <View style={styles.chartWrapper}>
        <Svg height={chartHeight} width={chartWidth}>
          {[1, 2, 3, 4, 5].map((level) => (
            <React.Fragment key={level}>
              <Line x1={paddingLeft} y1={getY(level)} x2={chartWidth - paddingRight}
                y2={getY(level)} stroke="#e1d4c4" strokeWidth="1" strokeDasharray="4 4" />
              <SvgText x={paddingLeft - 10} y={getY(level) + 4} fontSize="10"
                fill="#8B5E34" textAnchor="end">{level}</SvgText>
            </React.Fragment>
          ))}

          {validPoints.length > 0 && (
            <Polyline fill="none" stroke="#8B5E34" strokeWidth="3" points={validPoints} />
          )}

          {weeklyData.map((item, index) => {
            const score = Number(item.score);
            const hasScore = Number.isFinite(score) && score >= 1;
            const cx = getX(index);
            return (
              <React.Fragment key={`${item.date}-${index}`}>
                {hasScore && (
                  <Circle cx={cx} cy={getY(score)} r="5" fill="#5c8a5c"
                    stroke="#ffffff" strokeWidth="2" />
                )}
                <SvgText x={cx} y={chartHeight - 5} fontSize="11" fill="#777" textAnchor="middle">
                  {item.date}
                </SvgText>
              </React.Fragment>
            );
          })}
        </Svg>
      </View>
    );
  };

  // 起動準備中
  if (isLoading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>読み込み中...</Text>
      </SafeAreaView>
    );
  }

  // チュートリアル画面
  if (showTutorial) {
    const currentPage = tutorialPages[tutorialPage];
    return (
      <SafeAreaView style={styles.tutorialContainer}>
        <View style={styles.tutorialContent}>
          <Text style={styles.tutorialIcon}>{currentPage.icon}</Text>
          <Text style={styles.tutorialTitle}>{currentPage.title}</Text>
          <Text style={styles.tutorialDescription}>{currentPage.description}</Text>

          <View style={styles.pageIndicatorContainer}>
            {tutorialPages.map((page, index) => (
              <View
                key={index}
                style={[
                  styles.pageIndicator,
                  index === tutorialPage && styles.activePageIndicator,
                ]}
              />
            ))}
          </View>

          <Text style={styles.pageNumber}>
            {tutorialPage + 1} / {tutorialPages.length}
          </Text>

          <View style={styles.tutorialButtonContainer}>
            {tutorialPage > 0 ? (
              <TouchableOpacity style={styles.backButton} onPress={goToPreviousPage}>
                <Text style={styles.backButtonText}>戻る</Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.emptyButtonSpace} />
            )}

            {tutorialPage < tutorialPages.length - 1 ? (
              <TouchableOpacity style={styles.nextButton} onPress={goToNextPage}>
                <Text style={styles.nextButtonText}>次へ</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity style={styles.startButton} onPress={finishTutorial}>
                <Text style={styles.startButtonText}>始める</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {currentScreen === 'diary' && (
        <KeyboardAvoidingView
          style={styles.container}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >

            <Calendar
              onDayPress={handleDayPress}
              markedDates={
                selectedDate
                  ? {
                      [selectedDate]: {
                        selected: true,
                        selectedColor: '#8B5E34',
                      },
                    }
                  : {}
              }
            />

            {selectedDate ? (
              <View style={styles.diaryBox}>
                <Text style={styles.diaryTitle}>{selectedDate} の日記</Text>
                <Text style={styles.selectTitle}>今日の感情を選択してください</Text>
                <Text style={styles.selectHelp}>今日の気持ちに最も近い感情を1つ選んでください</Text>

                <View style={styles.emotionContainer}>
                  {emotions.map((emotion) => {
                    const isSelected = selectedEmotion?.score === emotion.score;
                    return (
                      <TouchableOpacity
                        key={emotion.score}
                        style={[styles.emotionButton, isSelected && styles.selectedEmotionButton]}
                        onPress={() => setSelectedEmotion(emotion)}
                      >
                        <Image
                          source={emotion.image}
                          style={styles.emotionImage}
                        />
                        <Text style={[styles.emotionLabel, isSelected && styles.selectedEmotionText]}>
                          {emotion.label}
                        </Text>
                        <View style={[styles.scoreBadge, isSelected && styles.selectedScoreBadge]}>
                          <Text style={[styles.scoreText, isSelected && styles.selectedScoreText]}>
                            {emotion.score}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {selectedEmotion && (
                  <View style={styles.selectedEmotionBox}>
                    <View style={styles.selectedEmotionSummaryRow}>
                      <Image
                        source={selectedEmotion.image}
                        style={styles.selectedEmotionImage}
                      />
                      <Text style={styles.selectedEmotionSummary}>
                        選択中：{selectedEmotion.label}
                      </Text>
                    </View>
                    <Text style={styles.selectedEmotionScore}>
                      感情スコア：{selectedEmotion.score} / 5
                    </Text>
                  </View>
                )}

                <Text style={styles.selectTitle}>タグを選択してください</Text>
                <Text style={styles.selectHelp}>タグは複数選択できます</Text>

                <View style={styles.choiceContainer}>
                  {tagOptions.map((tag) => {
                    const isSelected = selectedTags.includes(tag);
                    return (
                      <TouchableOpacity
                        key={tag}
                        style={[styles.tagButton, isSelected && styles.selectedTagButton]}
                        onPress={() => toggleTag(tag)}
                      >
                        <Text style={[styles.tagText, isSelected && styles.selectedTagText]}>
                          {tag}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <Text style={styles.selectTitle}>今日の日記</Text>
                <TextInput
                  style={styles.input}
                  placeholder="今日の日記を書いてください"
                  value={diaryText}
                  onChangeText={setDiaryText}
                  multiline
                  textAlignVertical="top"
                />

                <Text style={styles.selectTitle}>この日記をSNSに公開しますか？</Text>
                <View style={styles.publicChoiceContainer}>
                  <TouchableOpacity
                    style={[
                      styles.publicChoiceButton,
                      isPublic && styles.publicChoiceButtonSelected,
                    ]}
                    onPress={() => setIsPublic(true)}
                  >
                    <Text
                      style={[
                        styles.publicChoiceText,
                        isPublic && styles.publicChoiceTextSelected,
                      ]}
                    >
                      はい
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.publicChoiceButton,
                      !isPublic && styles.publicChoiceButtonSelected,
                    ]}
                    onPress={() => setIsPublic(false)}
                  >
                    <Text
                      style={[
                        styles.publicChoiceText,
                        !isPublic && styles.publicChoiceTextSelected,
                      ]}
                    >
                      いいえ
                    </Text>
                  </TouchableOpacity>
                </View>
                <Text style={styles.publicSettingHelp}>
                  「はい」を選んだ日記だけSNS画面に表示されます
                </Text>

                <Text style={styles.selectTitle}>日記の画像（任意）</Text>

                {selectedImage?.uri ? (
                  <View style={styles.selectedImageArea}>
                    <Image
                      source={{ uri: selectedImage.uri }}
                      style={styles.selectedImagePreview}
                    />
                    <View style={styles.imageButtonRow}>
                      <TouchableOpacity
                        style={styles.changeImageButton}
                        onPress={pickImage}
                      >
                        <Text style={styles.changeImageButtonText}>画像を変更</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.removeImageButton}
                        onPress={removeSelectedImage}
                      >
                        <Text style={styles.removeImageButtonText}>画像を外す</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : (
                  <TouchableOpacity
                    style={styles.pickImageButton}
                    onPress={pickImage}
                  >
                    <Text style={styles.pickImageButtonText}>
                      🖼️ スマホから画像を選ぶ
                    </Text>
                  </TouchableOpacity>
                )}

                <Button title="保存" onPress={saveDiary} />

                <View style={styles.savedDiaryArea}>
                  <Text style={styles.savedDiaryHeading}>この日に記録された日記</Text>
                  {isLoadingDiaries ? (
                    <View style={styles.diaryLoadingBox}>
                      <ActivityIndicator size="small" />
                      <Text style={styles.savedDiaryMessage}>日記を読み込み中...</Text>
                    </View>
                  ) : diaries.length === 0 ? (
                    <Text style={styles.savedDiaryMessage}>この日の日記はまだありません</Text>
                  ) : (
                    diaries.map((diary, index) => {
                      const isDeleting = deletingDiaryId === diary.id;
                      return (
                        <View
                          key={diary.id !== undefined ? String(diary.id) : `${diary.date}-${index}`}
                          style={styles.savedDiaryCard}
                        >
                          <Text style={styles.savedDiaryDate}>{diary.date || selectedDate}</Text>
                          <Text style={styles.savedDiaryEmotion}>
                            感情：{diary.emotion_emoji || ''} {diary.emotion || '未選択'}
                          </Text>
                          <Text style={styles.savedDiaryScore}>
                            感情スコア：{diary.emotion_score ?? '未設定'} / 5
                          </Text>
                          <Text style={styles.savedDiaryTags}>タグ：{diary.tags || 'なし'}</Text>
                          <Text style={styles.savedDiaryPublic}>
                            公開設定：{diary.is_public ? 'SNSに公開中' : '非公開'}
                          </Text>
                          <Text style={styles.savedDiaryContent}>{diary.content}</Text>

                          {diary.image_url ? (
                            <Image
                              source={{
                                uri: diary.image_url.startsWith('http')
                                  ? diary.image_url
                                  : `${API_BASE_URL}${diary.image_url}`,
                              }}
                              style={styles.savedDiaryImage}
                              resizeMode="cover"
                            />
                          ) : null}

                          <TouchableOpacity
                            style={[styles.deleteButton, isDeleting && styles.disabledDeleteButton]}
                            onPress={() => confirmDeleteDiary(diary.id)}
                            disabled={isDeleting}
                          >
                            {isDeleting ? (
                              <View style={styles.deleteLoadingArea}>
                                <ActivityIndicator size="small" color="#ffffff" />
                                <Text style={styles.deleteButtonText}>削除中...</Text>
                              </View>
                            ) : (
                              <Text style={styles.deleteButtonText}>この日記を削除</Text>
                            )}
                          </TouchableOpacity>
                        </View>
                      );
                    })
                  )}
                </View>
              </View>
            ) : (
              <Text style={styles.message}>日付をタップしてください</Text>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      )}
      
      {currentScreen === 'sns' && (
        <View style={styles.snsContainer}>
          <View style={styles.snsHeader}>
            <Text style={styles.snsHeaderTitle}>💬 ココロの広場</Text>
            <Text style={styles.snsHeaderSubTitle}>公開された日記だけを表示しています</Text>
          </View>

          <View style={styles.snsSearchArea}>
            <TextInput
              style={styles.snsSearchInput}
              value={snsSearchQuery}
              onChangeText={setSnsSearchQuery}
              placeholder="本文・ユーザー名・タグで検索"
              autoCapitalize="none"
              returnKeyType="search"
            />
          </View>

          {isLoadingSns && snsPosts.length === 0 ? (
            <View style={styles.snsLoadingArea}>
              <ActivityIndicator size="large" color="#8B5E34" />
              <Text style={styles.snsLoadingText}>公開日記を読み込み中...</Text>
            </View>
          ) : (
            <FlatList
              data={filteredSnsPosts}
              keyExtractor={(item) => String(item.id)}
              contentContainerStyle={styles.snsListContent}
              refreshControl={
                <RefreshControl
                  refreshing={isLoadingSns}
                  onRefresh={fetchSnsPosts}
                />
              }
              ListEmptyComponent={
                <View style={styles.snsEmptyArea}>
                  <Text style={styles.snsEmptyTitle}>公開日記はまだありません</Text>
                  <Text style={styles.snsEmptyText}>
                    日記画面で「SNSに公開する」を選んで保存してください。
                  </Text>
                </View>
              }
              renderItem={({ item }) => {
                const postImageUri = getSnsImageUri(item);

                return (
                  <View style={styles.snsPostCard}>
                    <View style={styles.snsPostHeader}>
                      {item.profile_image_url ? (
                        <Image
                          source={{ uri: getProfileImageUri(item.profile_image_url) }}
                          style={styles.snsAvatarImage}
                        />
                      ) : (
                        <View style={styles.snsAvatar}>
                          <Text style={styles.snsAvatarText}>
                            {String(item.user_name || '匿').charAt(0)}
                          </Text>
                        </View>
                      )}

                      <View style={styles.snsPostHeaderText}>
                        <Text style={styles.snsUserName}>
                          {item.user_name || '匿名ユーザー'}
                        </Text>
                        <Text style={styles.snsPostDate}>{item.date || ''}</Text>
                      </View>

                      {item.recommendationScore > 0 ? (
                        <Text style={styles.snsRecommendBadge}>おすすめ</Text>
                      ) : null}

                      {item.is_mine ? (
                        <Text style={styles.snsMineBadge}>自分の投稿</Text>
                      ) : null}
                    </View>

                    <View style={styles.snsEmotionArea}>
                      <Text style={styles.snsEmotionText}>
                        {item.emotion_emoji || ''} {item.emotion || ''}
                      </Text>
                      {item.emotion_score !== undefined ? (
                        <Text style={styles.snsEmotionScore}>
                          感情スコア：{item.emotion_score} / 5
                        </Text>
                      ) : null}
                    </View>

                    <Text style={styles.snsPostContent}>{item.content || ''}</Text>

                    {postImageUri ? (
                      <Image
                        source={{ uri: postImageUri }}
                        style={styles.snsPostImage}
                        resizeMode="cover"
                      />
                    ) : null}

                    {item.tags ? (
                      <View style={styles.snsTagsArea}>
                        {String(item.tags)
                          .split(',')
                          .map((tag) => tag.trim())
                          .filter(Boolean)
                          .map((tag, index) => (
                            <TouchableOpacity
                              key={`${tag}-${index}`}
                              onPress={() => setSnsSearchQuery(tag)}
                            >
                              <Text style={styles.snsTagText}>#{tag}</Text>
                            </TouchableOpacity>
                          ))}
                      </View>
                    ) : null}

                    <TouchableOpacity
                      style={[
                        styles.snsLikeButton,
                        item.liked_by_me && styles.snsLikedButton,
                      ]}
                      onPress={() => toggleSnsLike(item.id)}
                    >
                      <Text
                        style={[
                          styles.snsLikeText,
                          item.liked_by_me && styles.snsLikedText,
                        ]}
                      >
                        {item.liked_by_me ? '❤️' : '🤍'} {Number(item.likes) || 0} いいね
                      </Text>
                    </TouchableOpacity>
                  </View>
                );
              }}
            />
          )}
        </View>
      )}
      
      {/* 振り返り（分析）画面 */}
      {currentScreen === 'analytics' && (
        <ScrollView style={styles.myPageContainer} contentContainerStyle={styles.myPageContent}>
          <Text style={styles.myPageTitle}>📊 感情の振り返り</Text>

          <View style={styles.periodCard}>
            <Text style={styles.periodLabel}>📅 今週の対象期間</Text>
            <Text style={styles.periodValue}>
              {weekStartDate || '----/--/-- 00:00'} 〜 {weekEndDate || '----/--/-- 23:59'}
            </Text>
          </View>

          <View style={styles.analyticsCard}>
            <Text style={styles.analyticsCardTitle}>📈 週間感情スコアの変化（月〜日）</Text>
            {isLoadingAnalytics ? (
              <View style={styles.loadingChartContainer}>
                <ActivityIndicator size="large" color="#8B5E34" />
                <Text style={styles.loadingChartText}>分析データを取得中...</Text>
              </View>
            ) : renderWeeklyLineChart()}
          </View>

          <View style={styles.analyticsCard}>
            <Text style={styles.analyticsCardTitle}>📊 今週の気分分布（5つの感情）</Text>
            {isLoadingAnalytics ? (
              <ActivityIndicator size="small" color="#8B5E34" />
            ) : totalEmotionsCount === 0 ? (
              <Text style={styles.noDataText}>今週の感情データがありません</Text>
            ) : (
              <View>
                <View style={styles.stackedBarContainer}>
                  {emotionDistribution.map((item) =>
                    item.count === 0 ? null : (
                      <View key={item.label} style={[styles.barSegment, { width: `${item.percentage}%`, backgroundColor: item.color }]}>
                        {item.percentage > 8 && <Text style={styles.barEmojiOnGauge}>{item.emoji}</Text>}
                      </View>
                    )
                  )}
                </View>
                <View style={styles.legendContainer}>
                  {emotionDistribution.map((item) => (
                    <View key={item.label} style={styles.legendItem}>
                      <View style={[styles.legendColorBadge, { backgroundColor: item.color }]} />
                      <Text style={styles.legendText}>
                        {item.emoji} {item.label}: <Text style={styles.legendCount}>{item.count}件</Text>
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>

          <View style={styles.analyticsCard}>
            <Text style={styles.analyticsCardTitle}>🏷️ 今週のタグ使用ランキング</Text>
            {isLoadingAnalytics ? (
              <ActivityIndicator size="small" color="#8B5E34" />
            ) : tagRanking.length === 0 ? (
              <Text style={styles.noDataText}>使用されたタグがありません</Text>
            ) : (
              <View style={styles.rankingContainer}>
                {tagRanking.map((item, index) => (
                  <View key={item.name} style={styles.rankingRow}>
                    <View style={styles.rankingLeft}>
                      <View style={[styles.rankBadge, index === 0 && styles.rank1, index === 1 && styles.rank2, index === 2 && styles.rank3]}>
                        <Text style={styles.rankText}>{index + 1}</Text>
                      </View>
                      <Text style={styles.rankingTagName}>#{item.name}</Text>
                    </View>
                    <Text style={styles.rankingCount}>{item.count} 回使用</Text>
                  </View>
                ))}
              </View>
            )}
          </View>

          <View style={styles.analyticsCard}>
            <Text style={styles.analyticsCardTitle}>🗓️ 今週の心の傾向</Text>
            <View style={styles.averageContainer}>
              <Text style={styles.averageLabel}>平均スコア</Text>
              <View style={styles.averageRow}>
                <Text style={styles.averageValue}>{weeklyAverage.toFixed(2)}</Text>
                <Text style={styles.averageMax}>/ 5.00</Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: weeklyAverage === 0 ? '#f0e6d8' : weeklyAverage >= 3.5 ? '#e2f0d9' : weeklyAverage >= 2.5 ? '#fff2cc' : '#fce4d6' }]}>
                <Text style={[styles.statusText, { color: weeklyAverage === 0 ? '#777777' : weeklyAverage >= 3.5 ? '#385723' : weeklyAverage >= 2.5 ? '#7f6000' : '#c65911' }]}>
                  {weeklyAverage === 0
                    ? '今週の日記を投稿すると傾向が計算されます。'
                    : weeklyAverage >= 4
                    ? '最高の一週間でしたね。この調子で頑張りましょう。'
                    : weeklyAverage >= 3
                    ? 'いい感じの一週間でした。'
                    : weeklyAverage >= 2
                    ? '少し調子の悪い一週間でしたね。上を向いて歩きましょう。'
                    : '大変な一週間でしたね。タグを見ながら来週を少し楽にしていきましょう。'}
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      )}

      {currentScreen === 'mypage' && (
        <ScrollView
          style={styles.myPageContainer}
          contentContainerStyle={styles.myPageContent}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.myPageTitle}>👤 マイページ</Text>

          <View style={styles.profileCard}>
            {profileImageUri ? (
              <Image
                source={{ uri: getProfileImageUri(profileImageUri) }}
                style={styles.profileImageLarge}
              />
            ) : (
              <View style={styles.profileIconCircle}>
                <Text style={styles.profileIcon}>👤</Text>
              </View>
            )}

            <TouchableOpacity
              style={styles.profileImageChangeButton}
              onPress={pickAndSaveProfileImage}
              disabled={isUploadingProfileImage}
            >
              {isUploadingProfileImage ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <Text style={styles.profileImageChangeButtonText}>プロフィール画像を変更</Text>
              )}
            </TouchableOpacity>

            <Text style={styles.profileLabel}>ユーザーID</Text>

            {editingUserId ? (
              <>
                <TextInput
                  style={styles.userNameInput}
                  value={userIdInput}
                  onChangeText={setUserIdInput}
                  placeholder="新しいユーザーIDを入力"
                  autoCapitalize="none"
                  maxLength={50}
                />

                <TextInput
                  style={styles.userNameInput}
                  value={currentPassword}
                  onChangeText={setCurrentPassword}
                  placeholder="変更用パスワードを入力"
                  secureTextEntry
                  autoCapitalize="none"
                />

                <View style={styles.userNameButtonRow}>
                  <TouchableOpacity
                    style={styles.cancelNameButton}
                    onPress={cancelUserIdEdit}
                  >
                    <Text style={styles.cancelNameButtonText}>キャンセル</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.saveNameButton}
                    onPress={saveUserId}
                  >
                    <Text style={styles.saveNameButtonText}>保存</Text>
                  </TouchableOpacity>
                </View>
              </>
            ) : (
              <>
                <Text style={styles.userIdText}>
                  {userId || '未設定'}
                </Text>

                <TouchableOpacity
                  style={styles.editNameButton}
                  onPress={() => {
                    setUserIdInput(userId);
                    setEditingUserId(true);
                  }}
                >
                  <Text style={styles.editNameButtonText}>
                    ユーザーIDを変更
                  </Text>
                </TouchableOpacity>
              </>
            )}

            <View style={styles.profileDivider} />

            <Text style={styles.profileLabel}>ユーザーID変更用パスワード</Text>

            {settingPassword ? (
              <>
                <TextInput
                  style={styles.userNameInput}
                  value={newPassword}
                  onChangeText={setNewPassword}
                  placeholder="新しいパスワード（4文字以上）"
                  secureTextEntry
                  autoCapitalize="none"
                />

                <TextInput
                  style={styles.userNameInput}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="確認用パスワード"
                  secureTextEntry
                  autoCapitalize="none"
                />

                <View style={styles.userNameButtonRow}>
                  <TouchableOpacity
                    style={styles.cancelNameButton}
                    onPress={() => {
                      setNewPassword('');
                      setConfirmPassword('');
                      setSettingPassword(false);
                    }}
                  >
                    <Text style={styles.cancelNameButtonText}>キャンセル</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.saveNameButton}
                    onPress={saveUserPassword}
                  >
                    <Text style={styles.saveNameButtonText}>設定</Text>
                  </TouchableOpacity>
                </View>
              </>
            ) : (
              <TouchableOpacity
                style={styles.editNameButton}
                onPress={() => setSettingPassword(true)}
              >
                <Text style={styles.editNameButtonText}>パスワードを設定・変更</Text>
              </TouchableOpacity>
            )}

            <View style={styles.profileDivider} />

            <Text style={styles.profileLabel}>ユーザー名</Text>

            {editingUserName ? (
              <>
                <TextInput
                  style={styles.userNameInput}
                  value={userNameInput}
                  onChangeText={setUserNameInput}
                  placeholder="ユーザー名を入力"
                  maxLength={20}
                />
                <View style={styles.userNameButtonRow}>
                  <TouchableOpacity style={styles.cancelNameButton} onPress={cancelUserNameEdit}>
                    <Text style={styles.cancelNameButtonText}>キャンセル</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.saveNameButton} onPress={saveUserName}>
                    <Text style={styles.saveNameButtonText}>保存</Text>
                  </TouchableOpacity>
                </View>
              </>
            ) : (
              <>
                <Text style={styles.userNameText}>{userName}</Text>
                <TouchableOpacity
                  style={styles.editNameButton}
                  onPress={() => {
                    setUserNameInput(userName);
                    setEditingUserName(true);
                  }}
                >
                  <Text style={styles.editNameButtonText}>ユーザー名を変更</Text>
                </TouchableOpacity>
              </>
            )}
          </View>

          <View style={styles.interestProfileCard}>
            <Text style={styles.profileLabel}>興味のあるジャンル</Text>
            <Text style={styles.interestProfileHelp}>
              選んだジャンルの投稿がSNSで上に表示されやすくなります。
            </Text>

            {editingInterests ? (
              <>
                <View style={styles.choiceContainer}>
                  {interestOptions.map((tag) => {
                    const selected = interestDraft.includes(tag);
                    return (
                      <TouchableOpacity
                        key={tag}
                        style={[styles.tagButton, selected && styles.selectedTagButton]}
                        onPress={() => toggleInterestDraft(tag)}
                      >
                        <Text style={[styles.tagText, selected && styles.selectedTagText]}>
                          {tag}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <Text style={styles.interestEmptyHelp}>
                  すべて外して保存すると、ジャンル指定なしになります。
                </Text>

                <View style={styles.userNameButtonRow}>
                  <TouchableOpacity style={styles.cancelNameButton} onPress={cancelInterestEdit}>
                    <Text style={styles.cancelNameButtonText}>キャンセル</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.saveNameButton} onPress={saveInterests}>
                    <Text style={styles.saveNameButtonText}>保存</Text>
                  </TouchableOpacity>
                </View>
              </>
            ) : (
              <>
                <View style={styles.savedInterestsArea}>
                  {userInterests.length > 0 ? (
                    userInterests.map((tag) => (
                      <View key={tag} style={styles.savedInterestBadge}>
                        <Text style={styles.savedInterestBadgeText}>#{tag}</Text>
                      </View>
                    ))
                  ) : (
                    <Text style={styles.noInterestsText}>まだ選択されていません</Text>
                  )}
                </View>

                <TouchableOpacity style={styles.editNameButton} onPress={startInterestEdit}>
                  <Text style={styles.editNameButtonText}>興味のあるジャンルを変更</Text>
                </TouchableOpacity>
              </>
            )}
          </View>

          <View style={styles.diaryCountCard}>
            <Text style={styles.diaryCountIcon}>📚</Text>
            <View style={styles.diaryCountTextArea}>
              <Text style={styles.diaryCountLabel}>これまでに保存した日記</Text>
              {isLoadingDiaryCount ? (
                <View style={styles.diaryCountLoadingArea}>
                  <ActivityIndicator size="small" />
                  <Text style={styles.diaryCountLoadingText}>読み込み中...</Text>
                </View>
              ) : (
                <Text style={styles.diaryCountNumber}>
                  {diaryCount}
                  <Text style={styles.diaryCountUnit}>件</Text>
                </Text>
              )}
            </View>
          </View>

          <View style={styles.myPageSection}>
            <Text style={styles.myPageSectionTitle}>基本機能</Text>
            <TouchableOpacity style={styles.myPageMenuItem} onPress={replayInitialRegister}>
              <View style={styles.myPageMenuLeft}>
                <Text style={styles.myPageMenuIcon}>🪪</Text>
                <View style={styles.myPageMenuTextArea}>
                  <Text style={styles.myPageMenuTitle}>初回登録画面をもう一度見る</Text>
                  <Text style={styles.myPageMenuDescription}>
                    ユーザー情報を最初から入力し直せます
                  </Text>
                </View>
              </View>
              <Text style={styles.myPageMenuArrow}>›</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.myPageMenuItem} onPress={replayTutorial}>
              <View style={styles.myPageMenuLeft}>
                <Text style={styles.myPageMenuIcon}>📖</Text>
                <View style={styles.myPageMenuTextArea}>
                  <Text style={styles.myPageMenuTitle}>チュートリアルをもう一度見る</Text>
                  <Text style={styles.myPageMenuDescription}>アプリの使い方を最初から確認できます</Text>
                </View>
              </View>
              <Text style={styles.myPageMenuArrow}>›</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.myPageMenuItem} onPress={() => setCurrentScreen('diary')}>
              <View style={styles.myPageMenuLeft}>
                <Text style={styles.myPageMenuIcon}>📝</Text>
                <View style={styles.myPageMenuTextArea}>
                  <Text style={styles.myPageMenuTitle}>日記を書く</Text>
                  <Text style={styles.myPageMenuDescription}>カレンダー画面へ戻ります</Text>
                </View>
              </View>
              <Text style={styles.myPageMenuArrow}>›</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.myPageMenuItem} onPress={fetchDiaryCount} disabled={isLoadingDiaryCount}>
              <View style={styles.myPageMenuLeft}>
                <Text style={styles.myPageMenuIcon}>🔄</Text>
                <View style={styles.myPageMenuTextArea}>
                  <Text style={styles.myPageMenuTitle}>日記件数を更新</Text>
                  <Text style={styles.myPageMenuDescription}>最新の保存件数を取得します</Text>
                </View>
              </View>
              <Text style={styles.myPageMenuArrow}>›</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.myPageMenuItem, styles.deleteAllMenuItem]}
              onPress={confirmDeleteAllDiaries}
            >
              <View style={styles.myPageMenuLeft}>
                <Text style={styles.myPageMenuIcon}>🗑️</Text>
                <View style={styles.myPageMenuTextArea}>
                  <Text style={styles.deleteAllMenuTitle}>
                    すべての日記を削除
                  </Text>
                  <Text style={styles.myPageMenuDescription}>
                    現在のユーザーの日記だけをすべて削除します
                  </Text>
                </View>
              </View>
              <Text style={styles.deleteAllMenuArrow}>›</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}

      {/* ボトムナビゲーション：マイページの左側に「振り返り」を配置 */}
      <View style={styles.bottomNavigation}>
        <TouchableOpacity
          style={[styles.navigationButton, currentScreen === 'diary' && styles.activeNavigationButton]}
          onPress={() => setCurrentScreen('diary')}
        >
          <Text style={styles.navigationIcon}>📖</Text>
          <Text style={[styles.navigationText, currentScreen === 'diary' && styles.activeNavigationText]}>
            日記
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
              style={[
                styles.navigationButton,
                currentScreen === 'sns' &&
                  styles.activeNavigationButton,
              ]}
              onPress={() => setCurrentScreen('sns')}
            >
              <Text style={styles.navigationIcon}>
                💬
              </Text>
    
              <Text
                style={[
                  styles.navigationText,
                  currentScreen === 'sns' &&
                    styles.activeNavigationText,
                ]}
              >
                SNS
              </Text>
            </TouchableOpacity>

        {/* 振り返り画面遷移用ボタン */}
        <TouchableOpacity
          style={[styles.navigationButton, currentScreen === 'analytics' && styles.activeNavigationButton]}
          onPress={() => setCurrentScreen('analytics')}
        >
          <Text style={styles.navigationIcon}>📊</Text>
          <Text style={[styles.navigationText, currentScreen === 'analytics' && styles.activeNavigationText]}>
            振り返り
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.navigationButton, currentScreen === 'mypage' && styles.activeNavigationButton]}
          onPress={() => setCurrentScreen('mypage')}
        >
          <Text style={styles.navigationIcon}>👤</Text>
          <Text style={[styles.navigationText, currentScreen === 'mypage' && styles.activeNavigationText]}>
            マイページ
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7f1e8',
  },
  scrollContent: {
    paddingTop: 40,
    paddingBottom: 150,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  diaryBox: {
    margin: 20,
    padding: 15,
    backgroundColor: '#ffffff',
    borderRadius: 10,
  },
  diaryTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#5c3d24',
    marginBottom: 10,
  },
  selectTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#5c3d24',
    marginTop: 15,
    marginBottom: 8,
  },
  selectHelp: {
    fontSize: 13,
    color: '#777',
    marginBottom: 10,
  },
  emotionContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  emotionButton: {
    width: '48%',
    borderWidth: 1,
    borderColor: '#d8cbbb',
    borderRadius: 12,
    backgroundColor: '#ffffff',
    padding: 12,
    marginBottom: 10,
    alignItems: 'center',
  },
  selectedEmotionButton: {
    backgroundColor: '#8B5E34',
    borderColor: '#8B5E34',
  },
  emotionEmoji: {
    fontSize: 34,
    marginBottom: 5,
  },
  emotionImage: {
    width: 72,
    height: 72,
    resizeMode: 'contain',
    marginBottom: 7,
  },
  selectedEmotionSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  selectedEmotionImage: {
    width: 42,
    height: 42,
    resizeMode: 'contain',
    marginRight: 10,
  },
  emotionLabel: {
    fontSize: 14,
    color: '#5c3d24',
    textAlign: 'center',
    marginBottom: 7,
  },
  selectedEmotionText: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
  scoreBadge: {
    minWidth: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#f7f1e8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedScoreBadge: {
    backgroundColor: '#ffffff',
  },
  scoreText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#8B5E34',
  },
  selectedScoreText: {
    color: '#8B5E34',
  },
  selectedEmotionBox: {
    backgroundColor: '#f7f1e8',
    borderRadius: 10,
    padding: 14,
    marginTop: 5,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e1d4c4',
  },
  selectedEmotionSummary: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#5c3d24',
    marginBottom: 5,
  },
  selectedEmotionScore: {
    fontSize: 15,
    color: '#8B5E34',
  },
  choiceContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 5,
  },
  tagButton: {
    borderWidth: 1,
    borderColor: '#8aa58a',
    borderRadius: 18,
    paddingVertical: 8,
    paddingHorizontal: 14,
    marginRight: 8,
    marginBottom: 8,
    backgroundColor: '#ffffff',
  },
  selectedTagButton: {
    backgroundColor: '#5c8a5c',
    borderColor: '#5c8a5c',
  },
  tagText: {
    color: '#4d6b4d',
    fontSize: 14,
  },
  selectedTagText: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    minHeight: 150,
    marginBottom: 10,
    backgroundColor: '#ffffff',
    textAlignVertical: 'top',
  },
  pickImageButton: {
    borderWidth: 1,
    borderColor: '#8B5E34',
    borderRadius: 9,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: '#fffaf4',
    marginBottom: 15,
  },
  pickImageButtonText: {
    color: '#8B5E34',
    fontSize: 15,
    fontWeight: 'bold',
  },
  selectedImageArea: {
    marginBottom: 15,
  },
  selectedImagePreview: {
    width: '100%',
    height: 220,
    borderRadius: 10,
    backgroundColor: '#eee',
    marginBottom: 10,
  },
  imageButtonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  changeImageButton: {
    width: '48%',
    borderWidth: 1,
    borderColor: '#8B5E34',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  changeImageButtonText: {
    color: '#8B5E34',
    fontWeight: 'bold',
  },
  removeImageButton: {
    width: '48%',
    borderWidth: 1,
    borderColor: '#c94c4c',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  removeImageButtonText: {
    color: '#c94c4c',
    fontWeight: 'bold',
  },
  message: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
  },
  savedDiaryArea: {
    marginTop: 30,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#e5ddd3',
  },
  savedDiaryHeading: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#5c3d24',
    marginBottom: 12,
  },
  diaryLoadingBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  savedDiaryMessage: {
    textAlign: 'center',
    color: '#777',
    paddingVertical: 12,
    fontSize: 15,
  },
  savedDiaryCard: {
    backgroundColor: '#f7f1e8',
    borderRadius: 10,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e1d4c4',
  },
  savedDiaryDate: {
    fontSize: 13,
    color: '#777',
    marginBottom: 6,
  },
  savedDiaryEmotion: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#8B5E34',
    marginBottom: 6,
  },
  savedDiaryScore: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#a06d39',
    marginBottom: 6,
  },
  savedDiaryTags: {
    fontSize: 14,
    color: '#5c8a5c',
    marginBottom: 8,
  },
  savedDiaryContent: {
    fontSize: 16,
    lineHeight: 24,
    color: '#333',
  },
  savedDiaryImage: {
    width: '100%',
    height: 220,
    borderRadius: 10,
    marginTop: 12,
    backgroundColor: '#e5ddd3',
  },
  deleteButton: {
    marginTop: 15,
    paddingVertical: 11,
    paddingHorizontal: 15,
    borderRadius: 8,
    backgroundColor: '#c94c4c',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledDeleteButton: {
    opacity: 0.6,
  },
  deleteButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: 'bold',
  },
  deleteLoadingArea: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  myPageContainer: {
    flex: 1,
    backgroundColor: '#f7f1e8',
  },
  myPageContent: {
    paddingTop: 40,
    paddingHorizontal: 20,
    paddingBottom: 130,
  },
  myPageTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#5c3d24',
    textAlign: 'center',
    marginBottom: 25,
  },
  profileImageLarge: {
    width: 110,
    height: 110,
    borderRadius: 55,
    marginBottom: 12,
    backgroundColor: '#e8e8e8',
  },
  profileImageChangeButton: {
    minWidth: 190,
    minHeight: 42,
    borderRadius: 21,
    backgroundColor: '#5a7f6b',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 18,
    marginBottom: 18,
  },
  profileImageChangeButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  profileCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 22,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e1d4c4',
    marginBottom: 18,
  },
  profileIconCircle: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: '#f7f1e8',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  profileIcon: {
    fontSize: 42,
  },
  profileLabel: {
    fontSize: 13,
    color: '#777',
    marginBottom: 6,
  },
  userNameText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#5c3d24',
    marginBottom: 15,
  },
  userIdText: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#5c3d24',
    marginBottom: 15,
    textAlign: 'center',
  },
  profileDivider: {
    width: '100%',
    height: 1,
    backgroundColor: '#e1d4c4',
    marginVertical: 20,
  },
  editNameButton: {
    borderWidth: 1,
    borderColor: '#8B5E34',
    borderRadius: 9,
    paddingVertical: 9,
    paddingHorizontal: 18,
  },
  editNameButtonText: {
    color: '#8B5E34',
    fontSize: 14,
    fontWeight: 'bold',
  },
  userNameInput: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#cbbba7',
    borderRadius: 9,
    backgroundColor: '#ffffff',
    paddingVertical: 11,
    paddingHorizontal: 12,
    fontSize: 17,
    marginBottom: 12,
  },
  userNameButtonRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cancelNameButton: {
    width: '48%',
    borderWidth: 1,
    borderColor: '#8B5E34',
    borderRadius: 9,
    paddingVertical: 11,
    alignItems: 'center',
  },
  cancelNameButtonText: {
    color: '#8B5E34',
    fontWeight: 'bold',
  },
  saveNameButton: {
    width: '48%',
    backgroundColor: '#8B5E34',
    borderRadius: 9,
    paddingVertical: 11,
    alignItems: 'center',
  },
  saveNameButtonText: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
  interestProfileCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e1d4c4',
  },
  interestProfileHelp: {
    color: '#777777',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
    marginBottom: 12,
    textAlign: 'center',
  },
  interestEmptyHelp: {
    color: '#888888',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
  },
  savedInterestsArea: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginVertical: 12,
  },
  savedInterestBadge: {
    backgroundColor: '#eef7f0',
    borderWidth: 1,
    borderColor: '#8cb89f',
    borderRadius: 16,
    paddingVertical: 7,
    paddingHorizontal: 12,
  },
  savedInterestBadgeText: {
    color: '#5a7f6b',
    fontWeight: 'bold',
  },
  noInterestsText: {
    color: '#888888',
    fontSize: 14,
    paddingVertical: 8,
  },

  diaryCountCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e1d4c4',
    padding: 20,
    marginBottom: 24,
    flexDirection: 'row',
    alignItems: 'center',
  },
  diaryCountIcon: {
    fontSize: 42,
    marginRight: 18,
  },
  diaryCountTextArea: {
    flex: 1,
  },
  diaryCountLabel: {
    fontSize: 14,
    color: '#777',
    marginBottom: 5,
  },
  diaryCountNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#8B5E34',
  },
  diaryCountUnit: {
    fontSize: 17,
    color: '#5c3d24',
  },
  diaryCountLoadingArea: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 7,
  },
  diaryCountLoadingText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#777',
  },
  myPageSection: {
    marginBottom: 20,
  },
  myPageSectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#5c3d24',
    marginBottom: 10,
    marginLeft: 4,
  },
  myPageMenuItem: {
    minHeight: 82,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e1d4c4',
    paddingVertical: 14,
    paddingHorizontal: 15,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  myPageMenuLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  myPageMenuTextArea: {
    flex: 1,
  },
  myPageMenuIcon: {
    width: 42,
    fontSize: 26,
    marginRight: 10,
  },
  myPageMenuTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#5c3d24',
    marginBottom: 4,
  },
  myPageMenuDescription: {
    fontSize: 12,
    lineHeight: 18,
    color: '#777',
  },
  myPageMenuArrow: {
    fontSize: 30,
    color: '#8B5E34',
    marginLeft: 8,
  },
  deleteAllMenuItem: {
    borderColor: '#c94c4c',
    backgroundColor: '#fff5f5',
  },
  deleteAllMenuTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#c94c4c',
    marginBottom: 4,
  },
  deleteAllMenuArrow: {
    fontSize: 30,
    color: '#c94c4c',
    marginLeft: 8,
  },
  bottomNavigation: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    minHeight: 74,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e1d4c4',
    flexDirection: 'row',
    paddingBottom: Platform.OS === 'ios' ? 12 : 6,
  },
  navigationButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 8,
  },
  activeNavigationButton: {
    backgroundColor: '#f7f1e8',
  },
  navigationIcon: {
    fontSize: 25,
    marginBottom: 2,
  },
  navigationText: {
    fontSize: 12,
    color: '#777',
  },
  activeNavigationText: {
    color: '#8B5E34',
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f7f1e8',
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
  },
  tutorialContainer: {
    flex: 1,
    backgroundColor: '#f7f1e8',
  },
  tutorialContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  tutorialIcon: {
    fontSize: 90,
    marginBottom: 30,
  },
  tutorialTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#5c3d24',
    marginBottom: 25,
  },
  tutorialDescription: {
    fontSize: 18,
    lineHeight: 30,
    textAlign: 'center',
    color: '#444',
    minHeight: 120,
  },
  pageIndicatorContainer: {
    flexDirection: 'row',
    marginTop: 30,
    marginBottom: 15,
  },
  pageIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#d6c7b5',
    marginHorizontal: 6,
  },
  activePageIndicator: {
    width: 25,
    backgroundColor: '#8B5E34',
  },
  pageNumber: {
    fontSize: 14,
    color: '#777',
    marginBottom: 30,
  },
  tutorialButtonContainer: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  emptyButtonSpace: {
    width: 110,
  },
  backButton: {
    width: 110,
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#8B5E34',
    alignItems: 'center',
  },
  backButtonText: {
    color: '#8B5E34',
    fontSize: 17,
    fontWeight: 'bold',
  },
  nextButton: {
    width: 110,
    paddingVertical: 14,
    borderRadius: 10,
    backgroundColor: '#8B5E34',
    alignItems: 'center',
  },
  nextButtonText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: 'bold',
  },
  startButton: {
    width: 110,
    paddingVertical: 14,
    borderRadius: 10,
    backgroundColor: '#5c8a5c',
    alignItems: 'center',
  },
  startButtonText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: 'bold',
  },

  /* 振り返り画面用の追加スタイル */
  analyticsCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#e1d4c4',
    marginBottom: 18,
  },
  analyticsCardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#5c3d24',
    marginBottom: 15,
  },
  chartWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  noDataContainer: {
    height: 180,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noDataText: {
    color: '#777',
    fontSize: 14,
  },
  loadingChartContainer: {
    height: 180,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingChartText: {
    marginTop: 10,
    color: '#777',
  },
  averageContainer: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  averageLabel: {
    fontSize: 14,
    color: '#777',
    marginBottom: 5,
  },
  averageRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 15,
  },
  averageValue: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#8B5E34',
  },
  averageMax: {
    fontSize: 18,
    color: '#777',
    marginLeft: 5,
  },
  statusBadge: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    width: '100%',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
    lineHeight: 20,
  },

  periodCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 15,
    borderWidth: 1,
    borderColor: '#e1d4c4',
    marginBottom: 15,
    alignItems: 'center',
  },
  periodLabel: { fontSize: 13, color: '#777', marginBottom: 4 },
  periodValue: { fontSize: 15, fontWeight: 'bold', color: '#5c3d24', textAlign: 'center' },
  stackedBarContainer: {
    height: 32, flexDirection: 'row', backgroundColor: '#e1d4c4',
    borderRadius: 16, overflow: 'hidden', marginVertical: 12,
  },
  barSegment: { height: '100%', justifyContent: 'center', alignItems: 'center' },
  barEmojiOnGauge: { fontSize: 16 },
  legendContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 8 },
  legendItem: { flexDirection: 'row', alignItems: 'center', width: '48%', marginBottom: 10 },
  legendColorBadge: { width: 10, height: 10, borderRadius: 5, marginRight: 6 },
  legendText: { fontSize: 13, color: '#555', flexShrink: 1 },
  legendCount: { fontWeight: 'bold', color: '#333' },
  rankingContainer: { marginTop: 5 },
  rankingRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#f0e6d8',
  },
  rankingLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  rankBadge: {
    width: 22, height: 22, borderRadius: 11, backgroundColor: '#d6c7b5',
    alignItems: 'center', justifyContent: 'center', marginRight: 10,
  },
  rank1: { backgroundColor: '#ffd700' },
  rank2: { backgroundColor: '#c0c0c0' },
  rank3: { backgroundColor: '#cd7f32' },
  rankText: { fontSize: 12, fontWeight: 'bold', color: '#ffffff' },
  rankingTagName: { fontSize: 15, fontWeight: '600', color: '#5c3d24' },
  rankingCount: { fontSize: 14, color: '#8B5E34', fontWeight: 'bold' },

  publicChoiceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  publicChoiceButton: {
    width: '48%',
    borderWidth: 1,
    borderColor: '#8B5E34',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  publicChoiceButtonSelected: {
    backgroundColor: '#5c8a5c',
    borderColor: '#5c8a5c',
  },
  publicChoiceText: {
    color: '#8B5E34',
    fontSize: 16,
    fontWeight: 'bold',
  },
  publicChoiceTextSelected: {
    color: '#ffffff',
  },
  publicSettingHelp: {
    fontSize: 12,
    color: '#777',
    marginBottom: 15,
    textAlign: 'center',
  },
  savedDiaryPublic: {
    fontSize: 13,
    color: '#777',
    marginBottom: 8,
  },


  /* SNS画面 */
  snsContainer: { flex: 1, backgroundColor: '#f7f1e8' },
  snsHeader: { backgroundColor: '#8B5E34', paddingVertical: 15, alignItems: 'center' },
  snsHeaderTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  snsHeaderSubTitle: { color: '#f7eadc', fontSize: 12, marginTop: 4 },
  snsSearchArea: { padding: 12, backgroundColor: '#fff' },
  snsSearchInput: { backgroundColor: '#f7f1e8', borderRadius: 20, paddingVertical: 10, paddingHorizontal: 16 },
  snsLoadingArea: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  snsLoadingText: { marginTop: 10, color: '#777' },
  snsListContent: { padding: 14, paddingBottom: 120, flexGrow: 1 },
  snsEmptyArea: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30 },
  snsEmptyTitle: { fontSize: 18, fontWeight: 'bold', color: '#5c3d24', marginBottom: 8 },
  snsEmptyText: { color: '#777', textAlign: 'center', lineHeight: 21 },
  snsPostCard: { backgroundColor: '#fff', borderRadius: 14, padding: 15, marginBottom: 14, borderWidth: 1, borderColor: '#e1d4c4' },
  snsPostHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  snsAvatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#5c8a5c', justifyContent: 'center', alignItems: 'center' },
  snsAvatarText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  snsAvatarImage: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#e8e8e8' },
  snsPostHeaderText: { flex: 1, marginLeft: 10 },
  snsUserName: { color: '#5c3d24', fontSize: 16, fontWeight: 'bold' },
  snsPostDate: { color: '#888', fontSize: 12, marginTop: 2 },
  snsRecommendBadge: {
    color: '#b56b16',
    fontSize: 11,
    fontWeight: 'bold',
    backgroundColor: '#fff4d9',
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 10,
    marginRight: 5,
  },
  snsMineBadge: { color: '#5c8a5c', fontSize: 11, fontWeight: 'bold' },
  snsEmotionArea: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f7f1e8', borderRadius: 8, paddingVertical: 8, paddingHorizontal: 10, marginBottom: 10 },
  snsEmotionText: { color: '#8B5E34', fontSize: 14, fontWeight: 'bold', flexShrink: 1 },
  snsEmotionScore: { color: '#777', fontSize: 12, marginLeft: 8 },
  snsPostContent: { color: '#333', fontSize: 16, lineHeight: 24 },
  snsPostImage: { width: '100%', height: 230, borderRadius: 10, marginTop: 12, backgroundColor: '#eee' },
  snsTagsArea: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 12, gap: 8 },
  snsTagText: { color: '#5c8a5c', fontWeight: 'bold' },
  snsLikeButton: { marginTop: 14, borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 12 },
  snsLikedButton: { backgroundColor: '#fff0f0', borderRadius: 8, paddingHorizontal: 10, paddingBottom: 10 },
  snsLikeText: { color: '#777', fontWeight: 'bold' },
  snsLikedText: { color: '#b34242' },
});