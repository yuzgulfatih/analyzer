import {
    TouchableOpacity,
    View,
    Modal,
    StyleSheet,
  } from "react-native";
  import { spacing } from "../../styles/theme/spacing";
  import SmallText from "../texts/SmallText";
  import { colors } from "../../styles/theme/colors";
  import { SelectBox, FillSelectBox } from "../../Icons"; // FillSelectBox'u ekliyoruz
  import { typography } from "../../styles/theme/typography";
  
  export default function SurveyOrderCard({
    style,
    orderType,
    setOrderType,
    isOrderVisible,
    setOrderVisible,
  }) {
    const handleOutsideClick = () => {
      setOrderVisible(false);
    };

  
    return (
      <>
        {isOrderVisible && (
          <Modal
            transparent={true}
            visible={isOrderVisible}
            onRequestClose={handleOutsideClick}
          >
            <TouchableOpacity
              style={styles.modalOverlay}
              activeOpacity={1}
              onPress={handleOutsideClick}
            >
              <View style={[styles.orderCard, style]}>
                <View style={styles.orderOptions}>
                  <TouchableOpacity
                    onPress={() => {
                      setOrderVisible(false);
                      setOrderType("createdAt");
                    }}
                    style={styles.orderOption}
                  >
                    {orderType === "createdAt" ? <FillSelectBox /> : <SelectBox />}
                    <SmallText
                      text={"Oluşturulma Tarihine Göre"}
                      color={colors.gray}
                      marginLeft={spacing.horizontal12}
                      style={styles.orderText}
                    />
                  </TouchableOpacity>
  
                  <TouchableOpacity
                    onPress={() => {
                      setOrderVisible(false);
                      setOrderType("alphabetical");
                    }}
                    style={styles.orderOption}
                  >
                    {orderType === "alphabetical" ? <FillSelectBox /> : <SelectBox />}
                    <SmallText
                      text={"Alfabetik"}
                      color={colors.gray}
                      marginLeft={spacing.horizontal12}
                      style={styles.orderText}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          </Modal>
        )}
      </>
    );
  }
  
  const styles = StyleSheet.create({
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.1)',
    },
    orderCard: {
      position: 'absolute',
      top: spacing.vertical154,
      left: spacing.horizontal21,
      width: spacing.horizontal154,
      backgroundColor: colors.white,
      borderRadius: 12,
      shadowColor: colors.black,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 12,
      elevation: 5,
      zIndex: 1000,
    },
    orderOptions: {
      padding: spacing.vertical12,
    },
    orderOption: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: spacing.vertical12,
      borderBottomWidth: 1,
      borderBottomColor: colors.lightGray,
    },
    orderText: {
      fontSize: typography.fontSize.sm,
      fontWeight: typography.fontWeight.medium,
    },
  });
  