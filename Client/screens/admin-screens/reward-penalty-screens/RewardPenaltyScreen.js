import { StyleSheet, View, TouchableOpacity, FlatList, Pressable } from "react-native";
import MainPage from "../../../components/MainPage";
import PageHeader from "../../../components/PageHeader";
import MediumTitle from "../../../components/titles/MediumTitle";
import { spacing } from "../../../styles/theme/spacing";
import GradientText from "../../../components/texts/GradientText";
import { Order, AddUser } from "../../../Icons";
import { colors } from "../../../styles/theme/colors";
import RewardPenaltyCard from "../../../components/cards/RewardPenaltyCard";
import { useState, useEffect } from "react";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import useFetchScoreTypesByScores from "../../../hooks/useFetchScoreTypesByScores";
import useFetchScoreTypesByName from "../../../hooks/useFetchScoreTypesByName";
import ManageRewardPenaltyCard from "../../../components/cards/ManageRewardPenaltyCard";
import React from "react";
import ConfirmationModal from "../../../components/modals/ConfirmationModal";
import useDeleteScoreType from "../../../hooks/useDeleteScoreType";
import OrderCard from '../../../components/cards/OrderCard';
import ScoreService from '../../../services/ScoreService';

export default function RewardPenaltyScreen({ route }) {
  const [isOrderVisible, setOrderVisible] = useState(false);
  const [orderType, setOrderType] = useState("");
  const [openMenu, setOpenMenu] = useState({ item: null, position: null });
  const [isDeleteModalVisible, setDeleteModalVisible] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const { deleteScoreType } = useDeleteScoreType();

  useEffect(() => {
    if (route.params?.resetOrder) {
      setOrderVisible(false);
      setOrderType("");
    }
  }, [route.params]);

  const [scoreTypes, setScoreTypes] = useState([]);
  const [loadingInitial, setLoadingInitial] = useState(true);

  // İlk açılışta orderType boşsa normal scoreTypes çek
  useEffect(() => {
    if (!orderType) {
      setLoadingInitial(true);
      ScoreService.getScoreTypes().then((data) => {
        setScoreTypes(data);
        setLoadingInitial(false);
      }).catch(() => setLoadingInitial(false));
    }
  }, [orderType, refreshTrigger]);

  const {
    scoreTypes: byScores,
    loading: loadingByScores,
    error: errorByScores,
  } = useFetchScoreTypesByScores(orderType);

  const {
    scoreTypes: byNames,
    loading: loadingByNames,
    error: errorByNames,
  } = useFetchScoreTypesByName(orderType);

  useEffect(() => {
    if (orderType === "alphabetical") {
      setScoreTypes(byNames);
    } else if (orderType === "rating") {
      setScoreTypes(byScores);
    }
  }, [orderType, byScores, byNames]);
  console.log(scoreTypes);

  const handlePress = () => {
    setOrderVisible(!isOrderVisible);
  };

  const [selectedType, setSelectedType] = useState(null);

  const handleTypePress = (type) => {
    setSelectedType(selectedType?.id === type.id ? null : type);
  };
  const navigation = useNavigation();

  useFocusEffect(
    React.useCallback(() => {
      return () => {
        setOpenMenu({ item: null, position: null });
      };
    }, [])
  );

  const handleDelete = (item) => {
    setItemToDelete(item);
    setDeleteModalVisible(true);
  };

  const handleCloseDeleteModal = () => {
    setDeleteModalVisible(false);
    setItemToDelete(null);
  };

  const handleDeleteFeature = async () => {
    if (itemToDelete) {
      try {
        await deleteScoreType(itemToDelete.id);
        setDeleteModalVisible(false);
        setItemToDelete(null);
        // Sayfayı yenilemek için refreshTrigger'ı artır
        setRefreshTrigger(prev => prev + 1);
      } catch (error) {
        console.error('Silme işlemi başarısız:', error);
        setDeleteModalVisible(false);
        setItemToDelete(null);
      }
    }
  };

  const handleOrderTypeChange = (type) => {
    if (orderType !== type) setOrderType(type);
    setOrderVisible(false);
  };

  return (
    <MainPage header={<PageHeader title={"Ödül/Ceza"} />}>
      <View
        style={{
          width: spacing.horizontal382,
        }}
      >
        <MediumTitle title={"A Fabrikası"} marginTop={spacing.vertical48} />
        <View style={styles.tabContent}>
          <TouchableOpacity style={styles.actionButton} onPress={handlePress}>
            <View style={{ marginRight: spacing.horizontal12 }}>
              <Order />
            </View>
            <GradientText
              firstColor={colors.primary}
              secondColor={colors.secondary}
              text={"Sırala"}
              style={{ fontSize: 14, fontWeight: "bold" }}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate("AddRewardPenaltyScreen")}
          >
            <View style={{ marginRight: spacing.horizontal12 }}>
              <AddUser />
            </View>
            <GradientText
              firstColor={colors.primary}
              secondColor={colors.secondary}
              text={"Özellik Ekle"}
              style={{
                fontSize: 14,
                fontWeight: "bold",
                lineHeight: spacing.vertical21,
              }}
            />
          </TouchableOpacity>
        </View>
        <View style={{ width: "100%" }}>
          {loadingInitial ? null : (
            <FlatList
              data={scoreTypes}
              style={{ marginTop: spacing.verticalXLarge }}
              contentContainerStyle={{
                paddingBottom: 250,
                zIndex: 1,
              }}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <RewardPenaltyCard
                  item={item}
                  isSelected={selectedType?.id === item.id}
                  onPress={() => handleTypePress(item)}
                  isMenuOpen={openMenu.item?.id === item.id}
                  onMenuOpen={(item, position) => setOpenMenu({ item, position })}
                  onMenuClose={() => setOpenMenu({ item: null, position: null })}
                />
              )}
              ItemSeparatorComponent={() => (
                <View style={{ height: spacing.vertical12 }} />
              )}
              showsVerticalScrollIndicator={false}
              onScroll={() => setOpenMenu({ item: null, position: null })}
              scrollEventThrottle={16}
            />
          )}
        </View>
      </View>
      {isOrderVisible && (
        <OrderCard
          orderType={orderType}
          setOrderVisible={setOrderVisible}
          isOrderVisible={isOrderVisible}
          setOrderType={handleOrderTypeChange}
          style={{
            position: "absolute",
            top: spacing.vertical154,
            left: 20,
            zIndex: 10,
          }}
        />
      )}
      {openMenu.item && openMenu.position && (
        <Pressable
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 9998,
          }}
          onPress={() => setOpenMenu({ item: null, position: null })}
        >
          <ManageRewardPenaltyCard
            item={openMenu.item}
            style={{
              position: "absolute",
              top: openMenu.position.y - spacing.vertical180,
              right: openMenu.position.x,
              zIndex: 9999,
              elevation: 9999,
            }}
            onClose={() => setOpenMenu({ item: null, position: null })}
            onDelete={handleDelete}
          />
        </Pressable>
      )}
      {isDeleteModalVisible && (
        <ConfirmationModal
          text={"Bu özelliği silmek istediğinizden emin misiniz?"}
          onClose={handleCloseDeleteModal}
          onPress={handleDeleteFeature}
        />
      )}
    </MainPage>
  );
}

const styles = StyleSheet.create({
  tabContent: {
    width: "100%",
    flexDirection: "row", // Yan yana hizalama
    justifyContent: "space-between", // Bir sağa, bir sola hizalama
    alignItems: "center", // Dikey hizalama
    marginTop: spacing.verticalXLarge, // Üstten boşluk ekleyin
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
  },
});
