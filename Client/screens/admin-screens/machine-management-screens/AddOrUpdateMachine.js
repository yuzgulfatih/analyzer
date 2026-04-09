import MainPage from "../../../components/MainPage";
import { useRoute, useNavigation } from "@react-navigation/native";
import PageHeader from "../../../components/PageHeader";
import { spacing } from "../../../styles/theme/spacing";
import { View } from "react-native";
import CustomTextInputNew from "../../../components/inputs/CustomTextInputNew";
import { colors } from "../../../styles/theme/colors";
import NoneBorderRightTopButton from "../../../components/buttons/NoneBorderRightTopButton";
import useUpdateMachine from "../../../hooks/useUpdateMachine";
import useCreateMachine from "../../../hooks/useCreateMachine";
import { useState, useEffect } from "react";

export default function AddOrUpdateMachineScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { item } = route.params;
  const [name, setName] = useState(item ? item.name : "");
  const [speed, setSpeed] = useState(item ? (item.speed ? item.speed.toString() : "") : "");
  
  const handleSuccess = () => {
    // Navigate back to machine list after successful operation
    setTimeout(() => {
      navigation.goBack();
    }, 1000);
  };

  const {
    updateMachine,
    loading: updateLoading,
    successMessage: updateSuccess,
  } = useUpdateMachine(handleSuccess);
  const {
    createMachine,
    loading: createLoading,
    successMessage: createSuccess,
  } = useCreateMachine(handleSuccess);

  const handleUpdate = () => {
    if(item){
      updateMachine(item.id, name, speed)
    } else {
      console.log("FLAG1");
      createMachine(1 ,name, speed);
    }
  };

  return (
    <MainPage header={<PageHeader title={`Makina ${item ? "Düzenleme" : "Ekleme"}`} />}>
      <View
        style={{
          width: spacing.horizontal349,
          marginTop: spacing.vertical52,
          alignItems: "center",
        }}
      >
        <CustomTextInputNew
          labelText={"Makina adı"}
          value={name}
          onChangeText={(text) => setName(text)}
          marginTop={spacing.horizontal36}
          height={spacing.vertical72}
          isEditable={true}
          placeholderText={item ? item.name :""}
        />
        <CustomTextInputNew
          labelText={"Makina Hızı"}
          value={speed}
          onChangeText={(text) => setSpeed(text)}
          marginTop={spacing.horizontal36}
          height={spacing.vertical72}
          isEditable={true}
          placeholderText={item ? (item.speed ? item.speed.toString() : "") : ""}
          keyboardType="numeric"
        />
        <NoneBorderRightTopButton
          backgroundColor={colors.yellow}
          text={item ? "Değiştir" : "Ekle"}
          width="100%"
          marginTop={spacing.vertical382}
          textColor={colors.white}
          onPress={handleUpdate}
          disabled={updateLoading || createLoading}
        />
      </View>
    </MainPage>
  );
}
