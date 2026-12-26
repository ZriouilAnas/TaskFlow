import { useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";

import { getCategories, modifierTache } from "../services/api";
import { annulerRappel } from "../services/notifications";
import { COULEURS } from "../styles/couleurs";

export default function ModifierScreen({ route, navigation }: any) {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [category, setCategory] = useState("");

  const { tache } = route.params;

  const [titre, setTitre] = useState(tache.titre || "");
  const [description, setDescription] = useState(tache.description || "");
  const [categorie, setCategorie] = useState(tache.categorie || "");
  const [terminee, setTerminee] = useState(tache.terminee || false);
  const [priorite, setPriorite] = useState(tache.priorite || "");
  const [latitude, setLatitude] = useState<string>(
    tache.latitude?.toString() || "",
  );
  const [longitude, setLongitude] = useState<string>(
    tache.longitude?.toString() ?? "",
  );
  const [address, setAddress] = useState(tache.address || "");
  const [photo, setPhoto] = useState(tache.photo || "");

  const handleOpenCategories = async () => {
    setVisible(true);

    try {
      setLoading(true);

      const data = await getCategories();
      setCategories(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const modifier = async () => {
    if (!titre.trim()) {
      Alert.alert("Erreur", "Le titre est obligatoire");
      return;
    }

    try {
      console.log(tache);
      const lat = latitude.trim() === "" ? null : Number(latitude.trim());
      const lon = longitude.trim() === "" ? null : Number(longitude.trim());
      await modifierTache(tache.id, {
        titre,
        description,
        categorie_id: categorie.id,
        terminee,
        priorite,
        latitude: lat !== null && Number.isFinite(lat) ? lat : null,
        longitude: lon !== null && Number.isFinite(lon) ? lon : null,
        address: address.trim() === "" ? null : address.trim(),
        photo: photo.trim() === "" ? null : photo.trim(),
      });

      if (terminee) {
        await annulerRappel(tache.id);
      }

      Alert.alert("Succès", "La tâche a été modifiée avec succès !", [
        {
          text: "OK",
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error) {
      console.log(error);

      Alert.alert("Erreur", "Impossible de modifier la tâche");
    }
  };

  return (
    <SafeAreaView style={styles.ecran}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 16 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.contenu}>
          <Text style={styles.titre}>Modifier une tâche</Text>

          <TextInput
            style={styles.champ}
            placeholder="Titre"
            value={titre}
            onChangeText={setTitre}
          />

          <TextInput
            style={styles.champ}
            placeholder="Description"
            value={description}
            onChangeText={setDescription}
          />

          <View style={{ padding: 20 }}>
            <Pressable style={styles.dropdown} onPress={handleOpenCategories}>
              <Text>{categorie?.nom || "Select category"}</Text>
              <Text>▼</Text>
            </Pressable>

            <Modal
              visible={visible}
              transparent
              animationType="fade"
              onRequestClose={() => setVisible(false)}
            >
              <Pressable
                style={styles.overlay}
                onPress={() => setVisible(false)}
              >
                <View style={styles.modal}>
                  <FlatList
                    data={categories}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item }) => (
                      <Pressable
                        style={styles.option}
                        onPress={() => {
                          setCategorie(item);
                          setVisible(false);
                        }}
                      >
                        <Text>{item.nom}</Text>
                      </Pressable>
                    )}
                  />
                </View>
              </Pressable>
            </Modal>
          </View>

          <View style={styles.ligneSwitch}>
            <Text style={styles.label}>
              {terminee ? "Terminé" : "Non terminé"}
            </Text>

            <Switch
              value={terminee}
              onValueChange={setTerminee}
              trackColor={{ false: "#ccc", true: "#4CAF50" }}
              thumbColor="#fff"
            />
          </View>

          <TextInput
            style={styles.champ}
            placeholder="Priorité"
            value={priorite}
            onChangeText={setPriorite}
          />
          <TextInput
            style={styles.champ}
            placeholder="Latitude"
            value={latitude}
            onChangeText={setLatitude}
          />
          <TextInput
            style={styles.champ}
            placeholder="Longitude"
            value={longitude}
            onChangeText={setLongitude}
          />

          <TextInput
            style={styles.champ}
            placeholder="Adresse"
            value={address}
            onChangeText={setAddress}
          />

          <TextInput
            style={styles.champ}
            placeholder="Photo"
            value={photo}
            onChangeText={setPhoto}
          />

          <Pressable style={styles.bouton} onPress={modifier}>
            <Text style={styles.texteBouton}>
              Enregistrer les modifications
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  ecran: {
    flex: 1,
    backgroundColor: COULEURS.fond,
  },
  contenu: {
    flex: 1,
    padding: 24,
  },
  titre: {
    fontSize: 28,
    fontWeight: "bold",
    color: COULEURS.primaire,
    marginBottom: 24,
  },
  champ: {
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    marginBottom: 16,
    color: COULEURS.texte,
  },
  ligneSwitch: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  label: {
    fontSize: 16,
    color: COULEURS.texte,
  },
  bouton: {
    backgroundColor: COULEURS.primaire,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },
  texteBouton: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  dropdown: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 15,
    borderRadius: 8,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    padding: 25,
  },
  modal: {
    backgroundColor: "white",
    borderRadius: 10,
    maxHeight: 300,
  },
  option: {
    padding: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: "#ddd",
  },
});
