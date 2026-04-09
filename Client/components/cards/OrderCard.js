import {
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
  Modal,
} from "react-native";
import { spacing } from "../../styles/theme/spacing";
import SmallText from "../texts/SmallText";
import { colors } from "../../styles/theme/colors";
import { SelectBox, FillSelectBox } from "../../Icons"; // FillSelectBox'u ekliyoruz

export default function OrderCard({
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
          <TouchableWithoutFeedback onPress={handleOutsideClick}>
            <View
              style={{
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
                backgroundColor: "transparent",
              }}
            >
              <View
                style={[
                  {
                    width: spacing.horizontal154,
                    height: spacing.vertical94,
                    backgroundColor: "#FFFFFF",
                    borderRadius: 8,
                    shadowColor: "#959DA5", // Gölgenin rengi
                    shadowOffset: { width: 0, height: 8 }, // Gölge ofseti
                    shadowOpacity: 0.2, // Gölgenin opaklık oranı
                    shadowRadius: 24, // Gölgenin bulanıklık yarıçapı
                    elevation: 5, // Android için elevation (gölge efekti)
                  },
                  style,
                ]}
              >
                <View
                  style={{
                    width: spacing.horizontal120,
                    height: spacing.vertical58,
                    flex: 1,
                    marginLeft: spacing.horizontal21,
                    marginRight: spacing.horizontal12,
                  }}
                >
                  {/* Puana göre sıralama */}
                  <TouchableOpacity
                    onPress={() => {
                      setOrderVisible(false);
                      setOrderType("rating");
                    }}
                    style={{
                      marginTop: spacing.vertical21,
                      flexDirection: "row",
                      alignItems: "center",
                      borderBottomWidth: 0.5,
                      borderBottomColor: colors.darkWhite,
                      paddingBottom: spacing.verticalSmall,
                    }}
                  >
                    {orderType === "rating" ? <FillSelectBox /> : <SelectBox />}
                    <SmallText
                      text={"Puana göre"}
                      color={colors.gray}
                      marginLeft={spacing.horizontal12}
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => {
                      setOrderVisible(false);
                      setOrderType("alphabetical");
                    }}
                    style={{
                      marginTop: spacing.verticalSmall,
                      flexDirection: "row",
                      alignItems: "center",
                    }}
                  >
                    {orderType === "alphabetical" ? (
                      <FillSelectBox />
                    ) : (
                      <SelectBox />
                    )}
                    <SmallText
                      text={"Alfabetik"}
                      color={colors.gray}
                      marginLeft={spacing.horizontal12}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </Modal>
      )}
    </>
  );
}
