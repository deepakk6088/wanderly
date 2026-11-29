
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Modal,
  Alert,
  ActivityIndicator,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";

const PROFILE_IMAGE_KEY = "@wanderly/profileImage";

export default function ProfileScreen() {
  const [profileImage, setProfileImage] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadProfileImage();
  }, []);

  const loadProfileImage = async () => {
    try {
      const savedImage = await AsyncStorage.getItem(PROFILE_IMAGE_KEY);
      if (savedImage) setProfileImage(savedImage);
    } catch (error) {
      Alert.alert("Error", "Unable to load your profile photo.");
    } finally {
      setLoading(false);
    }
  };

  const selectPhoto = async () => {
  try {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets?.length > 0) {
      setPreviewImage(result.assets[0].uri);
      setPreviewVisible(true);
    }
  } catch (error) {
    console.error("Image picker error:", error);

    Alert.alert(
      "Unable to open gallery",
      "Something went wrong while opening the photo picker. Please try again."
    );
  }
};

  const savePhoto = async () => {
    if (!previewImage) return;

    try {
      setSaving(true);
      await AsyncStorage.setItem(PROFILE_IMAGE_KEY, previewImage);
      setProfileImage(previewImage);
      setPreviewVisible(false);
      setPreviewImage(null);
      Alert.alert("Success", "Your profile photo has been updated.");
    } catch (error) {
      Alert.alert(
        "Unable to save",
        "Your profile photo could not be saved. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const cancelPreview = () => {
    setPreviewVisible(false);
    setPreviewImage(null);
  };

  const removePhoto = () => {
    Alert.alert(
      "Remove profile photo",
      "Are you sure you want to remove your profile photo?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            try {
              await AsyncStorage.removeItem(PROFILE_IMAGE_KEY);
              setProfileImage(null);
            } catch (error) {
              Alert.alert(
                "Error",
                "Unable to remove your profile photo."
              );
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F7F3" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>YOUR TRAVEL IDENTITY</Text>
            <Text style={styles.title}>Your world, your way.</Text>
          </View>

          <View style={styles.headerIcon}>
            <Ionicons
              name="person-outline"
              size={22}
              color="#304B3B"
            />
          </View>
        </View>

        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            {loading ? (
              <ActivityIndicator color="#304B3B" />
            ) : profileImage ? (
              <Image
                source={{ uri: profileImage }}
                style={styles.avatar}
              />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Ionicons
                  name="person"
                  size={48}
                  color="#829181"
                />
              </View>
            )}

            <Pressable
              style={styles.cameraButton}
              onPress={selectPhoto}
              accessibilityLabel="Choose profile photo"
            >
              <Ionicons
                name="camera"
                size={19}
                color="#FFFFFF"
              />
            </Pressable>
          </View>

          <Text style={styles.profileName}>Traveller</Text>
          <Text style={styles.profileSubtitle}>
            Make your profile yours.
          </Text>

          <Pressable
            style={styles.changePhotoButton}
            onPress={selectPhoto}
          >
            <Ionicons
              name="image-outline"
              size={18}
              color="#FFFFFF"
            />
            <Text style={styles.changePhotoText}>
              {profileImage ? "Change photo" : "Choose profile photo"}
            </Text>
          </Pressable>

          {profileImage && (
            <Pressable
              style={styles.removeButton}
              onPress={removePhoto}
            >
              <Ionicons
                name="trash-outline"
                size={16}
                color="#B64B4B"
              />
              <Text style={styles.removeButtonText}>
                Remove photo
              </Text>
            </Pressable>
          )}
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoIcon}>
            <Ionicons
              name="images-outline"
              size={22}
              color="#304B3B"
            />
          </View>

          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>
              Personalise your profile
            </Text>
            <Text style={styles.infoDescription}>
              Choose a photo from your gallery to make your
              Wanderly profile feel more personal.
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your profile</Text>

          <View style={styles.featureRow}>
            <Ionicons
              name="person-circle-outline"
              size={21}
              color="#304B3B"
            />
            <Text style={styles.featureText}>
              Personal travel profile
            </Text>
          </View>

          <View style={styles.featureRow}>
            <Ionicons
              name="image-outline"
              size={21}
              color="#304B3B"
            />
            <Text style={styles.featureText}>
              Gallery profile photo
            </Text>
          </View>

          <View style={styles.featureRow}>
            <Ionicons
              name="shield-checkmark-outline"
              size={21}
              color="#304B3B"
            />
            <Text style={styles.featureText}>
              Photo stored locally on your device
            </Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Collect moments, not just miles.
          </Text>
        </View>
      </ScrollView>

      <Modal
        visible={previewVisible}
        transparent
        animationType="fade"
        onRequestClose={cancelPreview}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.previewCard}>
            <Text style={styles.previewTitle}>
              Preview your photo
            </Text>

            <Text style={styles.previewSubtitle}>
              Make sure you like your new profile picture.
            </Text>

            {previewImage && (
              <Image
                source={{ uri: previewImage }}
                style={styles.previewAvatar}
              />
            )}

            <View style={styles.previewActions}>
              <Pressable
                style={styles.cancelButton}
                onPress={cancelPreview}
                disabled={saving}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>

              <Pressable
                style={styles.saveButton}
                onPress={savePhoto}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.saveText}>Save photo</Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8F7F3",
  },
  container: {
    paddingHorizontal: 22,
    paddingBottom: 35,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 15,
    marginBottom: 26,
  },
  eyebrow: {
    fontSize: 9,
    letterSpacing: 1.8,
    fontWeight: "700",
    color: "#A18B6C",
    marginBottom: 7,
  },
  title: {
    fontSize: 23,
    fontWeight: "800",
    letterSpacing: -0.7,
    color: "#253D32",
  },
  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#E6E9DF",
    justifyContent: "center",
    alignItems: "center",
  },
  profileCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 25,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ECEAE3",
  },
  avatarContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    position: "relative",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#E6E9DF",
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  avatarPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#E6E9DF",
  },
  cameraButton: {
    position: "absolute",
    right: 0,
    bottom: 3,
    width: 38,
    height: 38,
    borderRadius: 20,
    backgroundColor: "#304B3B",
    borderWidth: 3,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  profileName: {
    fontSize: 21,
    fontWeight: "800",
    color: "#253D32",
    marginTop: 18,
  },
  profileSubtitle: {
    fontSize: 12,
    color: "#89877E",
    marginTop: 6,
  },
  changePhotoButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#304B3B",
    borderRadius: 13,
    paddingVertical: 13,
    paddingHorizontal: 20,
    marginTop: 22,
    width: "100%",
    gap: 9,
  },
  changePhotoText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  removeButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingVertical: 12,
    marginTop: 6,
  },
  removeButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#B64B4B",
  },
  infoCard: {
    flexDirection: "row",
    backgroundColor: "#E9EAE1",
    borderRadius: 18,
    padding: 19,
    marginTop: 22,
    gap: 13,
  },
  infoIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#304B3B",
  },
  infoDescription: {
    fontSize: 12,
    color: "#77776F",
    lineHeight: 19,
    marginTop: 6,
  },
  section: {
    marginTop: 30,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: "#ECEAE3",
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#253D32",
    marginBottom: 18,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 17,
  },
  featureText: {
    fontSize: 12,
    color: "#66665E",
    flex: 1,
  },
  footer: {
    alignItems: "center",
    marginTop: 30,
  },
  footerText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#89877E",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(20,30,24,0.65)",
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
  },
  previewCard: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
  },
  previewTitle: {
    fontSize: 21,
    fontWeight: "800",
    color: "#253D32",
  },
  previewSubtitle: {
    fontSize: 12,
    color: "#89877E",
    marginTop: 8,
    textAlign: "center",
  },
  previewAvatar: {
    width: 220,
    height: 220,
    borderRadius: 110,
    marginTop: 25,
    backgroundColor: "#E6E9DF",
  },
  previewActions: {
    flexDirection: "row",
    width: "100%",
    gap: 12,
    marginTop: 28,
  },
  cancelButton: {
    flex: 1,
    borderRadius: 13,
    paddingVertical: 14,
    alignItems: "center",
    backgroundColor: "#F0F0EA",
  },
  cancelText: {
    color: "#304B3B",
    fontWeight: "700",
    fontSize: 13,
  },
  saveButton: {
    flex: 1,
    borderRadius: 13,
    paddingVertical: 14,
    alignItems: "center",
    backgroundColor: "#304B3B",
  },
  saveText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 13,
  },
});
