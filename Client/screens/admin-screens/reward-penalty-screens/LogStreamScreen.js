import {
  View,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Text,
} from "react-native";
import MainPage from "../../../components/MainPage";
import PageHeader from "../../../components/PageHeader";
import MediumTitle from "../../../components/titles/MediumTitle";
import { spacing } from "../../../styles/theme/spacing";
import SmallText from "../../../components/texts/SmallText";
import { useRoute } from "@react-navigation/native";
import { colors } from "../../../styles/theme/colors";
import { typography } from "../../../styles/theme/typography";
import { Bigger, FilterIcon, Lower } from "../../../Icons";
import GradientText from "../../../components/texts/GradientText";
import { useState, useEffect } from "react";
import ScoreLogCard from "../../../components/cards/ScoreLogCard";
import useFetchUserScoreLogs from "../../../hooks/useFetchUserScoreLogs";
import UserScoresFilterCard from "../../../components/cards/UserScoresFilterCard";
import useFetchUserPositivePoints from "../../../hooks/useFetchUserPositivePoints";
import useFetchUserNegativePoints from "../../../hooks/useFetchUserNegativePoints";

export default function LogStreamScreen() {
  const route = useRoute();
  const [filterCardVisible, setFilterCardVisible] = useState(false);
  const [filter, setFilter] = useState("");
  const { item } = route.params;
  const [logs, setLogs] = useState([]);

  const {
    logs: positive,
    loading: loadingPositive,
    error: errorPositive,
  } = useFetchUserPositivePoints(item.id, filter);

  const {
    logs: negative,
    loading: loadingNegative,
    error: errorNegative,
  } = useFetchUserNegativePoints(item.id, filter);

  const {
    logs: normal,
    loading: loadingNormal,
    error: errorNormal,
  } = useFetchUserScoreLogs(item.id);

  useEffect(() => {
    if (filter === "positive") {
      setLogs(positive);
    } else if (filter === "negative") {
      setLogs(negative);
    } else {
      setLogs(normal);
    }
  }, [
    filter,
    positive,
    errorPositive,
    loadingPositive,
    negative,
    errorNegative,
    loadingNegative,
    normal,
    loadingNormal,
    errorNormal,
  ]);
  console.log(logs);

  const logsPerPage = 4;
  const [currentPage, setCurrentPage] = useState(1);

  const indexOfLastLog = currentPage * logsPerPage;
  const indexOfFirstLog = indexOfLastLog - logsPerPage;
  const currentLogs = logs.slice(indexOfFirstLog, indexOfLastLog);

  const totalPages = Math.ceil(logs.length / logsPerPage);

  const handlePageChange = (pageNumber) => {
    if (pageNumber < 1 || pageNumber > totalPages) return;
    setCurrentPage(pageNumber);
  };

  const renderPaginationButtons = () => {
    const buttons = [];
    buttons.push(
      <TouchableOpacity
        key="prev"
        style={[styles.pageButton]}
        onPress={() => handlePageChange(currentPage - 1)}
        disabled={currentPage === 1}
      >
        <View
          style={[
            styles.pageButtonText,
            currentPage === 1 && styles.disabledText,
          ]}
        >
          <Lower />
        </View>
      </TouchableOpacity>
    );

    buttons.push(
      <TouchableOpacity
        key={1}
        style={[
          styles.pageButton,
          currentPage === 1 && styles.activePageButton,
        ]}
        onPress={() => handlePageChange(1)}
      >
        <Text
          style={[
            styles.pageButtonText,
            currentPage === 1
              ? styles.activePageButtonText
              : styles.inactivePageButtonText,
          ]}
        >
          1
        </Text>
      </TouchableOpacity>
    );

    let startPage = Math.max(2, currentPage - 1);
    let endPage = Math.min(totalPages - 1, currentPage + 1);

    if (startPage > 2) {
      buttons.push(
        <Text
          key="leftEllipsis"
          style={[styles.pageButtonText, styles.ellipsis]}
        >
          ...
        </Text>
      );
    }

    for (let i = startPage; i <= endPage; i++) {
      buttons.push(
        <TouchableOpacity
          key={i}
          style={[
            styles.pageButton,
            currentPage === i && styles.activePageButton,
          ]}
          onPress={() => handlePageChange(i)}
        >
          <Text
            style={[
              styles.pageButtonText,
              currentPage === i
                ? styles.activePageButtonText
                : styles.inactivePageButtonText,
            ]}
          >
            {i}
          </Text>
        </TouchableOpacity>
      );
    }

    if (endPage < totalPages - 1) {
      buttons.push(
        <Text
          key="rightEllipsis"
          style={[styles.pageButtonText, styles.ellipsis]}
        >
          ...
        </Text>
      );
    }

    if (totalPages > 1) {
      buttons.push(
        <TouchableOpacity
          key={totalPages}
          style={[
            styles.pageButton,
            currentPage === totalPages && styles.activePageButton,
          ]}
          onPress={() => handlePageChange(totalPages)}
        >
          <Text
            style={[
              styles.pageButtonText,
              currentPage === totalPages
                ? styles.activePageButtonText
                : styles.inactivePageButtonText,
            ]}
          >
            {totalPages}
          </Text>
        </TouchableOpacity>
      );
    }

    // Next button
    buttons.push(
      <TouchableOpacity
        key="next"
        style={[styles.pageButton]}
        onPress={() => handlePageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
      >
        <View
          style={[
            styles.pageButtonText,
            currentPage === totalPages && styles.disabledText,
          ]}
        >
          <Bigger />
        </View>
      </TouchableOpacity>
    );

    return buttons;
  };
  console.log(filter);

  return (
    <MainPage header={<PageHeader title={"Log"} />}>
      <View style={styles.container}>
        <MediumTitle title={"Log Akışı"} />

        <SmallText
          text={item.username}
          color={colors.black}
          textAlign="left"
          fontWeight={typography.fontWeight.medium}
          height={spacing.vertical21}
          marginTop={spacing.vertical28}
        />
        <View style={styles.tabContent}>
          <View style={styles.actionButton}>
            <GradientText
              firstColor={colors.primary}
              secondColor={colors.secondary}
              text={`Puan: ${item.overallScore}`}
              style={{ fontSize: 14, fontWeight: "bold" }}
            />
          </View>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => setFilterCardVisible(true)}
          >
            <View style={{ marginRight: spacing.horizontal12 }}>
              <FilterIcon />
            </View>
            <GradientText
              firstColor={colors.primary}
              secondColor={colors.secondary}
              text={"Filtrele"}
              style={{
                fontSize: 14,
                fontWeight: "bold",
              }}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.listContainer}>
          <FlatList
            data={currentLogs}
            style={{ marginTop: spacing.vertical28 }}
            contentContainerStyle={{
              paddingBottom: 0,
            }}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => <ScoreLogCard item={item} />}
            showsVerticalScrollIndicator={false}
          />
        </View>
      </View>
      <View style={styles.paginationContainer}>
        <View style={styles.pagination}>{renderPaginationButtons()}</View>
      </View>
                           {filterCardVisible && (
          <UserScoresFilterCard
            filter={filter}
            setFilterType={setFilter}
            isFilterVisible={filterCardVisible}
            setFilterVisible={setFilterCardVisible}
            style={{
              position: "absolute",
              top: spacing.vertical180,
              right: spacing.horizontal20,
              zIndex: 10,
            }}
          />
        )}
    </MainPage>
  );
}

const styles = StyleSheet.create({
  container: {
    width: spacing.horizontal382,
    height: spacing.vertical411,
    marginTop: spacing.vertical48,
  },
  listContainer: {
    flex: 1,
  },
  tabContent: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
  },
  paginationContainer: {
    width: "100%",
    alignItems: "center",
  },
  pagination: {
    width: spacing.horizontal234,
    marginTop: spacing.vertical284,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  pageButton: {
    width: spacing.horizontalXLarge,
    height: spacing.verticalXLarge,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: spacing.horizontalSmall,
    borderRadius: 4,
  },
  activePageButton: {
    backgroundColor: colors.yellow,
  },
  pageButtonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
  },
  activePageButtonText: {
    color: colors.white,
  },
  inactivePageButtonText: {
    color: colors.gray,
  },
  disabledText: {
    color: colors.gray,
  },
  ellipsis: {
    color: colors.gray,
    marginHorizontal: 4,
  },
});
