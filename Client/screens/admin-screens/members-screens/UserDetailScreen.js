import { useRoute } from "@react-navigation/native";
import MainPage from "../../../components/MainPage";
import PageHeader from "../../../components/PageHeader";
import { TouchableOpacity, View, Image, Text } from "react-native";
import { Edit, Machine, Production, Shift } from "../../../Icons";
import { spacing } from "../../../styles/theme/spacing";
import SmallText from "../../../components/texts/SmallText";
import { typography } from "../../../styles/theme/typography";
import GradientText from "../../../components/texts/GradientText";
import { colors } from "../../../styles/theme/colors";
import XSmallText from "../../../components/texts/XSmallText";
import { BarChart } from "react-native-gifted-charts";
import MediumText from "../../../components/texts/MediumText";
import NoneBorderRightTopButton from "../../../components/buttons/NoneBorderRightTopButton";
import { useNavigation } from "@react-navigation/native";

export default function UserDetailScreen() {
  const route = useRoute();
  const { item } = route.params;
  const navigation = useNavigation();
  /*  const barData = [
    {
      value: 40,
      label: "Jan",
      spacing: 2,
      labelWidth: 30,
      labelTextStyle: { color: "gray" },
      frontColor: "#177AD5",
    },
    { value: 20, frontColor: "#ED6665" },
    {
      value: 50,
      label: "Feb",
      spacing: 2,
      labelWidth: 30,
      labelTextStyle: { color: "gray" },
      frontColor: "#177AD5",
    },
    { value: 40, frontColor: "#ED6665" },
    {
      value: 75,
      label: "Mar",
      spacing: 2,
      labelWidth: 30,
      labelTextStyle: { color: "gray" },
      frontColor: "#177AD5",
    },
    { value: 25, frontColor: "#ED6665" },
    {
      value: 30,
      label: "Apr",
      spacing: 2,
      labelWidth: 30,
      labelTextStyle: { color: "gray" },
      frontColor: "#177AD5",
    },
    { value: 20, frontColor: "#ED6665" },
    {
      value: 60,
      label: "May",
      spacing: 2,
      labelWidth: 30,
      labelTextStyle: { color: "gray" },
      frontColor: "#177AD5",
    },
    { value: 40, frontColor: "#ED6665" },
    {
      value: 65,
      label: "Jun",
      spacing: 2,
      labelWidth: 30,
      labelTextStyle: { color: "gray" },
      frontColor: "#177AD5",
    },
    { value: 30, frontColor: "#ED6665" },
  ];

  const renderTitle = () => {
    return (
      <View>
        <View
          style={{
            flex: 1,
            flexDirection: "row",
            justifyContent: "space-evenly",
            marginTop: spacing.vertical18,
            backgroundColor: "yellow",
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <View
              style={{
                height: spacing.vertical10,
                width: spacing.horizontal10,
                borderRadius: 10,
                backgroundColor: colors.tertiary,
                marginRight: spacing.horizontalSmall,
              }}
            />
            <SmallText
              text={"Mesai"}
              width={spacing.horizontal37}
              height={spacing.vertical18}
              color={colors.gray}
            />
          </View>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <View
              style={{
                height: 12,
                width: 12,
                borderRadius: 6,
                backgroundColor: "#ED6665",
                marginRight: 8,
              }}
            />
            <Text
              style={{
                width: 60,
                height: 16,
                color: "lightgray",
              }}
            >
              Point 02
            </Text>
          </View>
        </View>
      </View>
    );
  }; */

  return (
    <MainPage header={<PageHeader title={"Üyeler"} />}>
      <TouchableOpacity
        style={{
          marginTop: spacing.vertical2XLarge,
          marginLeft: spacing.horizontal370,
          marginRight: spacing.horizontal44,
        }}
        onPress={() => navigation.navigate("ManageUserScreen", { item })}
      >
        <Edit />
      </TouchableOpacity>
      <View
        style={{ width: spacing.horizontal378, height: spacing.vertical650 }}
      >
        <View
          style={{
            alignItems: "center",
          }}
        >
          <View
            style={{
              alignItems: "center",
            }}
          >
            <Image
              source={
                item.image
                  ? { uri: item.image } // Base64 resmi kullan
                  : require("../../../assets/defaults/avatar.png") // Varsayılan avatar
              }
              style={{
                width: spacing.horizontal60,
                height: spacing.vertical60,
                borderRadius: 25,
              }}
            />
            <SmallText
              text={item.name}
              marginTop={spacing.verticalSmall}
              fontWeight={typography.fontWeight.medium}
              ellipsizeMode={"wrap"}
              numberOfLines={1}
            />
          </View>
          <GradientText
            text={`Puan: ${item.overallScore}`}
            firstColor={colors.primary}
            secondColor={colors.secondary}
            style={{
              fontWeight: typography.fontWeight.bold,
              fontFamily: typography.fontFamily.primary,
              fontSize: 14,
              lineHeight: spacing.verticalLarge,
            }}
          />
          <TouchableOpacity
            onPress={() => {
              navigation.navigate("LogStreamScreen", { item });
            }}
          >
            <XSmallText
              text={"Log görüntüle"}
              color={colors.gray}
              fontWeight={typography.fontWeight.medium}
              lineHeight={spacing.verticalMedium}
              underline={true}
            />
          </TouchableOpacity>
        </View>
        <View
          style={{
            height: spacing.vertical260,
            backgroundColor: colors.white,
            borderRadius: 8,
            marginTop: spacing.vertical2XLarge,
          }}
        >
          {/*  {renderTitle()}
          <BarChart
            data={barData}
            barWidth={8}
            spacing={24}
            roundedTop
            roundedBottom
            hideRules
            xAxisThickness={0}
            yAxisThickness={0}
            yAxisTextStyle={{ color: "gray" }}
            noOfSections={3}
            maxValue={75}
          /> */}
        </View>
        <MediumText
          text={"Şubat 16, 2025"}
          color={colors.gray}
          fontWeight={typography.fontWeight.medium}
          marginTop={spacing.vertical2XLarge}
        />
        <View
          style={{
            flexDirection: "row",
            marginTop: spacing.verticalXLarge,
            justifyContent: "space-between",
          }}
        >
          <View
            style={{
              shadowColor: "#64646F", // Gölge rengi
              shadowOffset: { width: 0, height: 7 }, // X: 0, Y: 7
              shadowOpacity: 0.2, // Opaklık %20
              shadowRadius: 29, // Blur: 29
              elevation: 5,
            }}
          >
            <NoneBorderRightTopButton
              width={spacing.horizontal183}
              height={spacing.vertical55}
              text={"Makine: A"}
              icon={<Machine />}
              backgroundColor={colors.white}
            />
          </View>
          <View
            style={{
              shadowColor: "#64646F", // Gölge rengi
              shadowOffset: { width: 0, height: 7 }, // X: 0, Y: 7
              shadowOpacity: 0.2, // Opaklık %20
              shadowRadius: 29, // Blur: 29
              elevation: 5,
            }}
          >
            <NoneBorderRightTopButton
              width={spacing.horizontal183}
              text={"Mesai: 6 saat"}
              icon={<Shift />}
              backgroundColor={colors.white}
            />
          </View>
        </View>
        <View
          style={{
            marginTop: spacing.verticalSmall,
            shadowColor: "#64646F", // Gölge rengi
            shadowOffset: { width: 0, height: 7 }, // X: 0, Y: 7
            shadowOpacity: 0.2, // Opaklık %20
            shadowRadius: 29, // Blur: 29
            elevation: 5,
          }}
        >
          <NoneBorderRightTopButton
            text={"Üretim: 150 adet"}
            icon={<Production />}
            backgroundColor={colors.white}
            height={spacing.vertical55}
          />
        </View>
      </View>
    </MainPage>
  );
}
