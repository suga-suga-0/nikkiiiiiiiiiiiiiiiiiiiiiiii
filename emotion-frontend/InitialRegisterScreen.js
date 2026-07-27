import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Alert, ScrollView, Modal, FlatList } from 'react-native';

export default function InitialRegisterScreen({ onComplete }) {
  const [currentStep, setCurrentStep] = useState(0);

  // フォームの入力データを管理するステート
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  
  // 生年月日用のステート（年・月・日を分けて管理）
  const [birthYear, setBirthYear] = useState('2000');
  const [birthMonth, setBirthMonth] = useState('01');
  const [birthDay, setBirthDay] = useState('01');
  const [showDatePicker, setShowDatePicker] = useState(false);

  // 都道府県用のステート
  const [prefecture, setPrefecture] = useState('東京都'); // 初期値
  const [showPrefPicker, setShowPrefPicker] = useState(false);

  const [gender, setGender] = useState('女性'); // 初期値
  const [interests, setInterests] = useState([]); // 複数選択用（配列）

  // 都道府県リスト
  const prefectures = [
    '北海道', '青森県', '岩手県', '宮城県', '秋田県', '山形県', '福島県',
    '茨城県', '栃木県', '群馬県', '埼玉県', '千葉県', '東京都', '神奈川県',
    '新潟県', '富山県', '石川県', '福井県', '山梨県', '長野県', '岐阜県',
    '静岡県', '愛知県', '三重県', '滋賀県', '京都府', '大阪府', '兵庫県',
    '奈良県', '和歌山県', '鳥取県', '島根県', '岡山県', '広島県', '山口県',
    '徳島県', '香川県', '愛媛県', '高知県', '福岡県', '佐賀県', '長崎県',
    '熊本県', '大分県', '宮崎県', '鹿児島県', '沖縄県'
  ];

  // 生年月日選択用の選択肢を生成
  const years = Array.from({ length: 100 }, (_, i) => String(2026 - i)); // 2026年から100年分
  const months = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'));
  const days = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0'));

  // 興味のあるジャンルの選択/解除を切り替える関数
  const toggleInterest = (item) => {
    if (interests.includes(item)) {
      setInterests(interests.filter((i) => i !== item));
    } else {
      setInterests([...interests, item]);
    }
  };

  // 次のステップへ進む（バリデーション付き）
  const nextStep = () => {
    if (currentStep === 0 && !email.trim()) {
      Alert.alert('入力エラー', 'メールアドレスを入力してください。');
      return;
    }
    if (currentStep === 1 && !username.trim()) {
      Alert.alert('入力エラー', 'お名前を入力してください。');
      return;
    }
    // ステップ2は選択式になったため、バリデーションは通過します。
    setCurrentStep(currentStep + 1);
  };

  // 前のステップに戻る
  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  // 入力した登録情報をApp.jsへ渡す
  const completeRegistration = () => {
    const trimmedEmail = email.trim();
    const trimmedUsername = username.trim();

    if (!trimmedEmail) {
      Alert.alert('入力エラー', 'ユーザーIDを入力してください');
      setCurrentStep(0);
      return;
    }

    if (!trimmedUsername) {
      Alert.alert('入力エラー', 'ユーザー名を入力してください');
      setCurrentStep(1);
      return;
    }

    onComplete({
      userId: trimmedEmail,
      userName: trimmedUsername,
      birthDate: `${birthYear}-${birthMonth}-${birthDay}`,
      prefecture,
      gender,
      interests,
    });
  };

  return (
    <View style={styles.body}>
      <View style={styles.container}>
        
        {/* ステップ0：メールアドレス */}
        {currentStep === 0 && (
          <View style={styles.stepBlock}>
            <Text style={styles.heading}>あなたのアドレス（ID）を入力してください</Text>
            <TextInput
              style={styles.input}
              placeholder="example@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
            <View style={styles.btnGroupSingle}>
              <TouchableOpacity style={styles.btnNext} onPress={nextStep}>
                <Text style={styles.btnNextText}>次へ</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* ステップ1：お名前 */}
        {currentStep === 1 && (
          <View style={styles.stepBlock}>
            <Text style={styles.heading}>お名前（ユーザー名）は？</Text>
            <TextInput
              style={styles.input}
              placeholder=" 山田太郎"
              value={username}
              onChangeText={setUsername}
            />
            <View style={styles.btnGroup}>
              <TouchableOpacity style={styles.btnBack} onPress={prevStep}>
                <Text style={styles.btnBackText}>戻る</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnNext} onPress={nextStep}>
                <Text style={styles.btnNextText}>次へ</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* ステップ2：生年月日（カレンダー・ドラムロール風選択式に改善） */}
        {currentStep === 2 && (
          <View style={styles.stepBlock}>
            <Text style={styles.heading}>あなたの生年月日を教えてください</Text>
            
            <TouchableOpacity 
              style={styles.pickerSelector} 
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={styles.pickerSelectorText}>
                 {birthYear}年 {birthMonth}月 {birthDay}日
              </Text>
            </TouchableOpacity>

            {/* 生年月日選択用モーダル */}
            <Modal visible={showDatePicker} transparent={true} animationType="fade">
              <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                  <Text style={styles.modalTitle}>生年月日を選択</Text>
                  
                  <View style={styles.wheelContainer}>
                    {/* 年 */}
                    <View style={styles.wheelColumn}>
                      <Text style={styles.wheelLabel}>年</Text>
                      <ScrollView nestedScrollEnabled style={styles.wheelScroll}>
                        {years.map((y) => (
                          <TouchableOpacity key={y} onPress={() => setBirthYear(y)}>
                            <Text style={[styles.wheelText, birthYear === y && styles.wheelTextActive]}>{y}</Text>
                          </TouchableOpacity>
                        ))}
                      </ScrollView>
                    </View>

                    {/* 月 */}
                    <View style={styles.wheelColumn}>
                      <Text style={styles.wheelLabel}>月</Text>
                      <ScrollView nestedScrollEnabled style={styles.wheelScroll}>
                        {months.map((m) => (
                          <TouchableOpacity key={m} onPress={() => setBirthMonth(m)}>
                            <Text style={[styles.wheelText, birthMonth === m && styles.wheelTextActive]}>{m}</Text>
                          </TouchableOpacity>
                        ))}
                      </ScrollView>
                    </View>

                    {/* 日 */}
                    <View style={styles.wheelColumn}>
                      <Text style={styles.wheelLabel}>日</Text>
                      <ScrollView nestedScrollEnabled style={styles.wheelScroll}>
                        {days.map((d) => (
                          <TouchableOpacity key={d} onPress={() => setBirthDay(d)}>
                            <Text style={[styles.wheelText, birthDay === d && styles.wheelTextActive]}>{d}</Text>
                          </TouchableOpacity>
                        ))}
                      </ScrollView>
                    </View>
                  </View>

                  <TouchableOpacity style={styles.modalCloseButton} onPress={() => setShowDatePicker(false)}>
                    <Text style={styles.modalCloseButtonText}>決定</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Modal>

            <View style={styles.btnGroup}>
              <TouchableOpacity style={styles.btnBack} onPress={prevStep}>
                <Text style={styles.btnBackText}>戻る</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnNext} onPress={nextStep}>
                <Text style={styles.btnNextText}>次へ</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* ステップ3：住んでる都道府県（新規追加） */}
        {currentStep === 3 && (
          <View style={styles.stepBlock}>
            <Text style={styles.heading}>お住まいの都道府県は？</Text>

            <TouchableOpacity 
              style={styles.pickerSelector} 
              onPress={() => setShowPrefPicker(true)}
            >
              <Text style={styles.pickerSelectorText}>
                📍 {prefecture}
              </Text>
            </TouchableOpacity>

            {/* 都道府県選択用モーダル */}
            <Modal visible={showPrefPicker} transparent={true} animationType="fade">
              <View style={styles.modalOverlay}>
                <View style={[styles.modalContent, { maxHeight: '70%' }]}>
                  <Text style={styles.modalTitle}>都道府県を選択</Text>
                  
                  <FlatList
                    data={prefectures}
                    keyExtractor={(item) => item}
                    renderItem={({ item }) => (
                      <TouchableOpacity 
                        style={[styles.prefItem, prefecture === item && styles.prefItemActive]}
                        onPress={() => {
                          setPrefecture(item);
                          setShowPrefPicker(false);
                        }}
                      >
                        <Text style={[styles.prefItemText, prefecture === item && styles.prefItemTextActive]}>
                          {item}
                        </Text>
                      </TouchableOpacity>
                    )}
                  />
                  
                  <TouchableOpacity style={styles.modalCloseButton} onPress={() => setShowPrefPicker(false)}>
                    <Text style={styles.modalCloseButtonText}>閉じる</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Modal>

            <View style={styles.btnGroup}>
              <TouchableOpacity style={styles.btnBack} onPress={prevStep}>
                <Text style={styles.btnBackText}>戻る</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnNext} onPress={nextStep}>
                <Text style={styles.btnNextText}>次へ</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* ステップ4：性別（元ステップ3） */}
        {currentStep === 4 && (
          <View style={styles.stepBlock}>
            <Text style={styles.heading}>あなたの性別を教えてください</Text>
            <View style={styles.selectorGroup}>
              {['女性', '男性', 'その他'].map((g) => (
                <TouchableOpacity
                  key={g}
                  style={[styles.selectButton, gender === g && styles.selectButtonActive]}
                  onPress={() => setGender(g)}
                >
                  <Text style={[styles.selectButtonText, gender === g && styles.selectButtonTextActive]}>
                    {gender === g ? '● ' : '○ '} {g}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.btnGroup}>
              <TouchableOpacity style={styles.btnBack} onPress={prevStep}>
                <Text style={styles.btnBackText}>戻る</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnNext} onPress={nextStep}>
                <Text style={styles.btnNextText}>次へ</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* ステップ5：興味のあるジャンル（元ステップ4） */}
        {currentStep === 5 && (
          <View style={styles.stepBlock}>
            <Text style={styles.heading}>興味のあるジャンルを選んでください</Text>
            <View style={styles.selectorGroup}>
              {['カフェ巡り', '映画鑑賞', '猫', '犬'].map((item) => {
                const isSelected = interests.includes(item);
                return (
                  <TouchableOpacity
                    key={item}
                    style={[styles.selectButton, isSelected && styles.selectButtonActive]}
                    onPress={() => toggleInterest(item)}
                  >
                    <Text style={[styles.selectButtonText, isSelected && styles.selectButtonTextActive]}>
                      {isSelected ? '■ ' : '□ '} {item}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <View style={styles.btnGroup}>
              <TouchableOpacity style={styles.btnBack} onPress={prevStep}>
                <Text style={styles.btnBackText}>戻る</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnNext} onPress={nextStep}>
                <Text style={styles.btnNextText}>登録してはじめる</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* ステップ6：設定完了（元ステップ5） */}
        {currentStep === 6 && (
          <View style={styles.stepBlock}>
            <Text style={styles.successHeading}>設定が完了しました！</Text>
            <Text style={styles.successDescription}>
              準備が整いました。{"\n"}アプリを始めましょう。
            </Text>
            <View style={styles.btnGroupSingle}>
              <TouchableOpacity style={styles.btnNext} onPress={completeRegistration}>
                <Text style={styles.btnNextText}>アプリを開く</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

      </View>
    </View>
  );
}

// スタイルシートのアップデート
const styles = StyleSheet.create({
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
});