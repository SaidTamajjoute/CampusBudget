import { useState } from 'react';
import {
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type Categorie = 'Cours' | 'Transport' | 'Vie';
type Filtre = 'Toutes' | 'En attente';
type Depense = {
  id: number;
  libelle: string;
  montant: number;
  categorie: Categorie;
  validee: boolean;
};

const BUDGET = 200;

function totale(depenses: Depense[]): number {
  let total = 0;
  for (const d of depenses) {
    total = total + d.montant;
  }
  return total;
}

function valider(libelle: string, montant: string): string | null {
  const taille = libelle.trim();
  if (taille.length === 0) {
    return 'Veuillez saisir un libellé';
  }
  const m = montant.trim().replace(',', '.');
  if (m === '' || isNaN(Number(m))) {
    return 'Montant invalide';
  }
  if (Number(m) <= 0) {
    return 'Le montant doit être supérieur à 0';
  }
  const aprevirgule = m.split('.')[1];
  if (aprevirgule && aprevirgule.length > 2) {
    return 'Maximum 2 chiffres après la virgule';
  }
  return null;
}

export default function App() {
  const [libelle, setLibelle] = useState('');
  const [montant, setMontant] = useState('');
  const [categorie, setCategorie] = useState<Categorie>('Transport');
  const [erreur, setErreur] = useState('');
  const [prochainId, setProchainId] = useState(5);
  const [idEnEdition, setIdEnEdition] = useState<number | null>(null);
  const [filtre, setFiltre] = useState<Filtre>('Toutes');
  const [depenses, setDepenses] = useState<Depense[]>([
    { id: 1, libelle: 'Cahier', montant: 35, categorie: 'Cours', validee: true },
    { id: 2, libelle: 'Transport', montant: 20, categorie: 'Transport', validee: false },
    { id: 3, libelle: 'Livre', montant: 120, categorie: 'Cours', validee: true },
    { id: 4, libelle: 'Cafe', montant: 15, categorie: 'Vie', validee: false },
  ]);

  const reinitialiserFormulaire = () => {
    setLibelle('');
    setMontant('');
    setCategorie('Transport');
    setErreur('');
    setIdEnEdition(null);
  };

  const soumettre = () => {
    const message = valider(libelle, montant);
    if (message) {
      setErreur(message);
      return;
    }

    const montantNombre = Number(montant.trim().replace(',', '.'));

    if (idEnEdition === null) {
      const nouvelle: Depense = {
        id: prochainId,
        libelle: libelle.trim(),
        montant: montantNombre,
        categorie: categorie,
        validee: false,
      };
      setDepenses([...depenses, nouvelle]);
      setProchainId(prochainId + 1);
    } else {
      setDepenses(
        depenses.map((d) =>
          d.id === idEnEdition
            ? { ...d, libelle: libelle.trim(), montant: montantNombre, categorie: categorie }
            : d
        )
      );
    }

    reinitialiserFormulaire();
  };

  const modifier = (d: Depense) => {
    setIdEnEdition(d.id);
    setLibelle(d.libelle);
    setMontant(String(d.montant));
    setCategorie(d.categorie);
    setErreur('');
  };

  const basculer = (id: number) => {
    setDepenses(
      depenses.map((d) => (d.id === id ? { ...d, validee: !d.validee } : d))
    );
  };

  const supprimer = (id: number) => {
    setDepenses(depenses.filter((d) => d.id !== id));
    if (id === idEnEdition) {
      reinitialiserFormulaire();
    }
  };

  const nombre = depenses.length;
  const total = totale(depenses);
  const valide = totale(depenses.filter((d) => d.validee));
  const enAttente = totale(depenses.filter((d) => !d.validee));
  const reste = BUDGET - total;

  const depensesVisibles =
    filtre === 'En attente' ? depenses.filter((d) => !d.validee) : depenses;

  const entete = (
    <View>
      <View style={styles.titreBox}>
        <Text style={styles.titre}>CampusBudget</Text>
      </View>

      <View style={styles.resume}>
        <Text style={styles.resumeTotal}>Total : {total} MAD</Text>
        {reste < 0 ? (
          <Text style={[styles.resumeReste, styles.rouge]}>
            Budget dépassé de {-reste} MAD
          </Text>
        ) : (
          <Text style={styles.resumeReste}>Budget restant : {reste} MAD</Text>
        )}
        <Text style={styles.resumeDetail}>Nombre de dépenses : {nombre}</Text>
        <Text style={styles.resumeDetail}>Montant validé : {valide} MAD</Text>
        <Text style={styles.resumeDetail}>Montant en attente : {enAttente} MAD</Text>
      </View>

      <View style={styles.formulaire}>
        <TextInput
          style={styles.input}
          placeholder="Libellé"
          value={libelle}
          onChangeText={setLibelle}
        />
        <TextInput
          style={styles.input}
          placeholder="Montant"
          value={montant}
          onChangeText={setMontant}
          keyboardType="numeric"
        />

        <View style={styles.ligne}>
          {(['Cours', 'Transport', 'Vie'] as Categorie[]).map((c) => (
            <Pressable
              key={c}
              onPress={() => setCategorie(c)}
              style={[
                styles.categorie,
                categorie === c && styles.categorieActive,
              ]}
            >
              <Text style={categorie === c ? styles.texteBlanc : styles.texteSombre}>
                {c}
              </Text>
            </Pressable>
          ))}
        </View>

        {erreur !== '' && <Text style={styles.erreur}>{erreur}</Text>}
      </View>

      <Pressable style={styles.boutonPrincipal} onPress={soumettre}>
        <Text style={styles.boutonPrincipalTexte}>
          {idEnEdition === null ? 'Ajouter' : 'Enregistrer'}
        </Text>
      </Pressable>

      {idEnEdition !== null && (
        <Pressable style={styles.boutonAnnuler} onPress={reinitialiserFormulaire}>
          <Text style={styles.boutonAnnulerTexte}>Annuler</Text>
        </Pressable>
      )}

      <View style={styles.filtres}>
        {(['Toutes', 'En attente'] as Filtre[]).map((f) => (
          <Pressable key={f} onPress={() => setFiltre(f)} style={styles.filtre}>
            <Text style={[styles.filtreTexte, filtre === f && styles.filtreActif]}>
              {f}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.ecran}>
      <FlatList
        style={styles.liste}
        contentContainerStyle={styles.listeContenu}
        keyboardShouldPersistTaps="handled"
        data={depensesVisibles}
        keyExtractor={(d) => String(d.id)}
        ListHeaderComponent={entete}
        ListEmptyComponent={
          <Text style={styles.vide}>
            {depenses.length === 0
              ? 'Aucune dépense pour le moment. Ajoutez-en une avec le formulaire.'
              : 'Aucune dépense en attente.'}
          </Text>
        }
        renderItem={({ item }) => (
          <View
            style={[
              styles.carte,
              item.id === idEnEdition && styles.carteEdition,
            ]}
          >
            <Text style={styles.carteTitre}>
              {item.libelle} : {item.montant} MAD
            </Text>
            <Text style={styles.carteInfo}>
              {item.categorie} - {item.validee ? 'Validée' : 'En attente'}
            </Text>
            <View style={styles.actions}>
              <Pressable onPress={() => basculer(item.id)}>
                <Text style={styles.actionBleu}>
                  {item.validee ? 'Mettre en attente' : 'Valider'}
                </Text>
              </Pressable>
              <Pressable onPress={() => modifier(item)}>
                <Text style={styles.actionVert}>Modifier</Text>
              </Pressable>
              <Pressable onPress={() => supprimer(item.id)}>
                <Text style={styles.actionRouge}>Supprimer</Text>
              </Pressable>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}
const BLEU = '#0b3c9e';

const styles = StyleSheet.create({
  ecran: {
    flex: 1,
    backgroundColor: '#ffffff',
    paddingTop: 30,
  },
  liste: {
    flex: 1,
  },
  listeContenu: {
    padding: 16,
    paddingBottom: 40,
  },
  titreBox: {
    backgroundColor: BLEU,
    borderRadius: 8,
    paddingVertical: 10,
    marginBottom: 12,
  },
  titre: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  resume: {
    backgroundColor: '#e8eefc',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    alignItems: 'center',
  },
  resumeTotal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: BLEU,
  },
  resumeReste: {
    fontSize: 14,
    color: BLEU,
    marginBottom: 6,
  },
  resumeDetail: {
    fontSize: 13,
    color: '#333333',
  },
  rouge: {
    color: '#c62828',
    fontWeight: 'bold',
  },
  formulaire: {
    borderWidth: 1,
    borderColor: '#c5d0ea',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#b0b8cc',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 10,
    fontSize: 15,
  },
  ligne: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  categorie: {
    flex: 1,
    paddingVertical: 10,
    marginHorizontal: 3,
    borderRadius: 6,
    backgroundColor: '#e0e0e0',
    alignItems: 'center',
  },
  categorieActive: {
    backgroundColor: BLEU,
  },
  texteBlanc: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
  texteSombre: {
    color: '#222222',
  },
  erreur: {
    color: '#c62828',
    marginTop: 10,
  },
  boutonPrincipal: {
    backgroundColor: BLEU,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  boutonPrincipalTexte: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  boutonAnnuler: {
    borderWidth: 1,
    borderColor: BLEU,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  boutonAnnulerTexte: {
    color: BLEU,
    fontWeight: 'bold',
  },
  filtres: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginVertical: 14,
  },
  filtre: {
    paddingHorizontal: 20,
    paddingVertical: 6,
  },
  filtreTexte: {
    fontSize: 15,
    color: '#555555',
  },
  filtreActif: {
    color: BLEU,
    fontWeight: 'bold',
    textDecorationLine: 'underline',
  },
  carte: {
    backgroundColor: '#f4f7fe',
    borderWidth: 1,
    borderColor: '#c5d0ea',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
  carteEdition: {
    borderColor: BLEU,
    borderWidth: 2,
  },
  carteTitre: {
    fontSize: 15,
    fontWeight: 'bold',
    color: BLEU,
    textAlign: 'center',
  },
  carteInfo: {
    fontSize: 13,
    color: '#444444',
    textAlign: 'center',
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 10,
  },
  actionBleu: {
    color: BLEU,
    fontSize: 14,
  },
  actionVert: {
    color: '#2e7d32',
    fontSize: 14,
  },
  actionRouge: {
    color: '#c62828',
    fontSize: 14,
  },
  vide: {
    textAlign: 'center',
    marginTop: 20,
    color: '#555555',
  },
});