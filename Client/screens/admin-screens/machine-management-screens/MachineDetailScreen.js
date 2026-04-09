import { StyleSheet, View } from "react-native";
import React, { useState } from 'react';
import { useRoute } from "@react-navigation/native";
import MainPage from "../../../components/MainPage";
import PageHeader from "../../../components/PageHeader";
import { colors } from "../../../styles/theme/colors";
import { typography } from "../../../styles/theme/typography";
import Accordion from 'react-native-collapsible/Accordion';
import { spacing } from "../../../styles/theme/spacing";
import { Machine, DropBox } from "../../../Icons";
import MediumText from "../../../components/texts/MediumText";

export default function MachineDetailScreen() {
  const route = useRoute();
  const { item } = route.params;
  const SECTIONS = [
    {
      title: item.name
    }
  ];
  const [activeSections, setActiveSections] = useState([]);

  const renderIcon = (iconType) => {
    switch (iconType) {
      case "DropBox":
        return <DropBox />;
      default:
        return <DropBox />;
    }
  };

  const _renderHeader = (section) => {
    return (
      <View style={styles.header}>
        <>
          <Machine />
          <MediumText
              text={section.title}
              fontWeight={typography.fontWeight.medium}
              numberOfLines={1}
              ellipsizeMode="tail"
              lineHeight={spacing.vertical72}
              marginLeft={spacing.horizontal21}
            />
        </>
      </View>
    );
  };

  const _renderContent = () => {
    return (
      <View style={styles.content}>
        {item.detail?.map((detail, index) => (
          <View
            key={index}
            style={styles.contentWrapper}
          >
            {renderIcon(detail.iconType)}
            <MediumText
              text={`${detail.metric}: ${detail.value}`}
              fontWeight={typography.fontWeight.medium}
              numberOfLines={1}
              ellipsizeMode="tail"
              lineHeight={spacing.vertical36}
              marginLeft={spacing.horizontal21}
            />
          </View>
        ))}
      </View>
    );
  };

  const _updateSections = (activeSections) => {
    setActiveSections(activeSections);
  };

  return (
    <MainPage header={<PageHeader title={"Makina Detayı"} />}>
      <View
        style={styles.mainWrapper}
      >
        <Accordion
          sections={SECTIONS}
          activeSections={activeSections}
          renderHeader={_renderHeader}
          renderContent={_renderContent}
          onChange={_updateSections}
        />

      </View>
    </MainPage>
  )
}

const styles = StyleSheet.create({
  mainWrapper: {
    textAlign: 'center',
    fontSize: typography.fontSize.lg,
    marginBottom: spacing.horizontal20,
    marginTop: spacing.horizontal20,
    width: spacing.horizontal382
  },
  header: {
    backgroundColor: colors.white,
    padding: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center"
  },
  content: {
    backgroundColor: colors.white,
    borderTopWidth: 1, borderTopColor: "#F1F1F1",
    padding: spacing.horizontal20
  },
  contentWrapper: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    marginLeft: spacing.horizontal36,
  }
});