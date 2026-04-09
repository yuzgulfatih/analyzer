import React, { useState, useCallback, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  TouchableWithoutFeedback,
  Alert,
} from "react-native";
import { spacing } from "../../styles/theme/spacing";
import { colors } from "../../styles/theme/colors";
import { typography } from "../../styles/theme/typography";
import ConfirmationModal from "../modals/ConfirmationModal";
import SmallText from "../texts/SmallText";
import { DropBox } from "../../Icons";
import useDeleteUser from "../../hooks/useDeleteUser";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function ManageUserCard({ style, item, position, onDeleteSuccess }) {
  const [modalState, setModalState] = useState({
    isCardVisible: true,
    isDeleteModalVisible: false
  });
  const [currentUserId, setCurrentUserId] = useState(null);
  const { deleteUser } = useDeleteUser();
  const navigation = useNavigation();

  useEffect(() => {
    const getCurrentUserId = async () => {
      const userId = await AsyncStorage.getItem("userId");
      setCurrentUserId(userId);
    };
    getCurrentUserId();
  }, []);

  const closeAllModals = useCallback(() => {
    setModalState({
      isCardVisible: false,
      isDeleteModalVisible: false
    });
  }, []);

  const handleDelete = useCallback(() => {
    if (currentUserId === item.id.toString()) {
      Alert.alert("Hata", "Kendi hesabınızı silemezsiniz!");
      return;
    }

    setModalState(prev => ({
      ...prev,
      isCardVisible: false
    }));
    
    setTimeout(() => {
      setModalState(prev => ({
        ...prev,
        isDeleteModalVisible: true
      }));
    }, 300);
  }, [currentUserId, item.id]);

  const handleCloseDeleteModal = useCallback(() => {
    setModalState(prev => ({
      ...prev,
      isDeleteModalVisible: false
    }));
  }, []);

  const handleDeleteUser = async () => {
    if (currentUserId === item.id.toString()) {
      Alert.alert("Hata", "Kendi hesabınızı silemezsiniz!");
      return;
    }

    try {
      await deleteUser(item.id);
      handleCloseDeleteModal();
      setModalState(prev => ({
        ...prev,
        isCardVisible: false
      }));
      if (onDeleteSuccess) {
        onDeleteSuccess();
      }
    } catch (error) {
      console.error("Error deleting user:", error);
    }
  };

  const handleNavigation = useCallback((screen) => {
    closeAllModals();
    navigation.navigate(screen, { item });
  }, [navigation, item, closeAllModals]);

  return (
    <>
      <Modal
        transparent={true}
        visible={modalState.isCardVisible}
        onRequestClose={closeAllModals}
      >
        <TouchableWithoutFeedback onPress={closeAllModals}>
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              backgroundColor: "transparent",
              left: position.x - spacing.horizontal400,
              top: position.y - spacing.vertical260,
            }}
          >
            <View
              style={[
                {
                  width: spacing.horizontal224,
                  height: spacing.vertical154,
                  backgroundColor: "#FFFFFF",
                  borderRadius: 8,
                  shadowColor: "#959DA5",
                  shadowOffset: { width: 0, height: 8 },
                  shadowOpacity: 0.2,
                  shadowRadius: 24,
                  elevation: 5,
                },
                style,
              ]}
            >
              <View
                style={{
                  width: spacing.horizontal164,
                  height: spacing.vertical12,
                  marginHorizontal: spacing.horizontal24,
                }}
              >
                <TouchableOpacity
                  style={{
                    height: spacing.vertical154 / 4,
                    marginTop: spacing.vertical12,
                    borderBottomWidth: 0.5,
                    borderBottomColor: colors.darkWhite,
                  }}
                  onPress={() => handleNavigation("AssignScoreScreen")}
                >
                  <SmallText
                    text={"Puan ver"}
                    fontWeight={typography.fontWeight.regular}
                    lineHeight={spacing.verticalLarge}
                    color={colors.gray}
                    textAlign="start"
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  style={{
                    height: spacing.vertical154 / 4,
                    marginTop: spacing.vertical12,
                    borderBottomWidth: 0.5,
                    borderBottomColor: colors.darkWhite,
                  }}
                  onPress={() => handleNavigation("LogStreamScreen")}
                >
                  <SmallText
                    text={"Puanları gör"}
                    fontWeight={typography.fontWeight.regular}
                    lineHeight={spacing.verticalLarge}
                    color={colors.gray}
                    textAlign="start"
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  style={{
                    height: spacing.vertical154 / 4,
                    marginTop: spacing.vertical12,
                  }}
                  onPress={handleDelete}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignContent: "center",
                    }}
                  >
                    <DropBox />
                    <SmallText
                      text={" Kullanıcı sil"}
                      fontWeight={typography.fontWeight.medium}
                      lineHeight={spacing.verticalLarge}
                      color={colors.red}
                      textAlign="start"
                    />
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      <ConfirmationModal
        visible={modalState.isDeleteModalVisible}
        text={"Kullanıcıyı silmek istediğinize emin misiniz?"}
        onClose={handleCloseDeleteModal}
        onPress={handleDeleteUser}
      />
    </>
  );
}
