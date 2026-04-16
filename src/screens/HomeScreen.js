import { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  RefreshControl,
  useWindowDimensions,
} from 'react-native';
import { useData } from '../context/DataContext';
import { colors } from '../theme/colors';
import NewsCard from '../components/NewsCard';
import ScreenHeader from '../components/ScreenHeader';
import FadeInView from '../components/FadeInView';

const GALERIA = [
  { id: '1', uri: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=400', label: 'Entrega Nov 2025' },
  { id: '2', uri: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=400', label: 'Centro Sur' },
  { id: '3', uri: 'https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?w=400', label: 'Meta alcanzada' },
  { id: '4', uri: 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=400', label: '500 familias' },
  { id: '5', uri: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=400', label: 'Campaña escolar' },
  { id: '6', uri: 'https://images.unsplash.com/photo-1526772662000-3f88f10405ff?w=400', label: 'Niños felices' },
];

const CAROUSEL = [
  {
    id: '1',
    uri: 'https://images.unsplash.com/photo-1526772662000-3f88f10405ff?w=800',
    texto: '¡Juntos hacemos sonreír a los niños! 😊',
  },
  {
    id: '2',
    uri: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=800',
    texto: 'Juntos contra el hambre',
  },
  {
    id: '3',
    uri: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=800',
    texto: 'Llevamos alimentos a quien más lo necesita',
  },
  {
    id: '4',
    uri: 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=800',
    texto: '500+ familias ayudadas este mes',
  },
  {
    id: '5',
    uri: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=800',
    texto: 'Alimentando el futuro de nuestra comunidad',
  },
];

export default function HomeScreen({ navigation }) {
  const { noticias, metaDonaciones } = useData();
  const { width } = useWindowDimensions();
  const [busqueda, setBusqueda] = useState('');
  const [refrescando, setRefrescando] = useState(false);
  const [imagenActual, setImagenActual] = useState(0);
  const carouselRef = useRef(null);

  const progreso = Math.min(metaDonaciones.actual / metaDonaciones.meta, 1);

  const noticiasFiltradas = noticias.filter((n) =>
    n.titulo?.toLowerCase().includes(busqueda.toLowerCase()) ||
    n.descripcion?.toLowerCase().includes(busqueda.toLowerCase())
  );

  useEffect(() => {
    const intervalo = setInterval(() => {
      setImagenActual((prev) => {
        const siguiente = (prev + 1) % CAROUSEL.length;
        carouselRef.current?.scrollTo({ x: siguiente * width, animated: true });
        return siguiente;
      });
    }, 3500);
    return () => clearInterval(intervalo);
  }, [width]);

  const handleRefrescar = async () => {
    setRefrescando(true);
    await new Promise((r) => setTimeout(r, 800));
    setRefrescando(false);
  };

  return (
    <View style={styles.container}>
      <ScreenHeader title="Hambre cero" emoji="🍚" />

      <FadeInView>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refrescando}
            onRefresh={handleRefrescar}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
      >
        {/* Carousel */}
        <View>
          <ScrollView
            ref={carouselRef}
            horizontal
            pagingEnabled
            scrollEnabled={false}
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => {
              const idx = Math.round(e.nativeEvent.contentOffset.x / width);
              setImagenActual(idx);
            }}
          >
            {CAROUSEL.map((item) => (
              <View key={item.id} style={{ width }}>
                <Image
                  source={{ uri: item.uri }}
                  style={[styles.heroImage, { width }]}
                  resizeMode="cover"
                />
                <View style={styles.heroOverlay}>
                  <Text style={styles.heroTexto}>{item.texto}</Text>
                </View>
              </View>
            ))}
          </ScrollView>
          <View style={styles.dotsContainer}>
            {CAROUSEL.map((_, i) => (
              <View key={i} style={[styles.dot, imagenActual === i && styles.dotActivo]} />
            ))}
          </View>
        </View>

        <View style={styles.body}>
          <TouchableOpacity
            style={styles.btnDonar}
            onPress={() => navigation.navigate('Donar')}
          >
            <Text style={styles.btnDonarText}>Donar Ahora</Text>
          </TouchableOpacity>

          <View style={styles.metaContainer}>
            <Text style={styles.metaLabel}>
              Meta mensual: ${metaDonaciones.actual.toLocaleString()} / ${metaDonaciones.meta.toLocaleString()} · {Math.round(progreso * 100)}%
            </Text>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${progreso * 100}%` }]} />
            </View>
          </View>

          {/* Galería de eventos */}
          <Text style={styles.sectionTitle}>Galería de Eventos</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.galeriaScroll}
            contentContainerStyle={{ gap: 10, paddingRight: 4 }}
          >
            {GALERIA.map((foto) => (
              <View key={foto.id} style={styles.galeriaItem}>
                <Image source={{ uri: foto.uri }} style={styles.galeriaImg} resizeMode="cover" />
                <Text style={styles.galeriaLabel}>{foto.label}</Text>
              </View>
            ))}
          </ScrollView>

          <View style={styles.buscadorContainer}>
            <Text style={styles.buscadorIcono}>🔍</Text>
            <TextInput
              style={styles.buscadorInput}
              placeholder="Buscar noticias..."
              placeholderTextColor={colors.textLight}
              value={busqueda}
              onChangeText={setBusqueda}
            />
            {busqueda.length > 0 && (
              <TouchableOpacity onPress={() => setBusqueda('')}>
                <Text style={styles.buscadorLimpiar}>✕</Text>
              </TouchableOpacity>
            )}
          </View>

          <Text style={styles.sectionTitle}>Noticias y Eventos</Text>

          {noticiasFiltradas.length === 0 ? (
            <View style={styles.sinResultados}>
              <Text style={styles.sinResultadosTexto}>Sin resultados para "{busqueda}"</Text>
            </View>
          ) : (
            noticiasFiltradas.map((item) => (
              <NewsCard
                key={item.id}
                item={item}
                onPress={() => navigation.navigate('NoticiaDetalle', { noticia: item })}
              />
            ))
          )}
        </View>
      </ScrollView>
      </FadeInView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  heroImage: { height: 210 },
  heroOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  heroTexto: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 8,
    gap: 6,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.border,
  },
  dotActivo: {
    backgroundColor: colors.primary,
    width: 18,
  },
  body: { padding: 16 },
  btnDonar: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 16,
  },
  btnDonarText: { color: colors.white, fontSize: 16, fontWeight: 'bold' },
  metaContainer: { marginBottom: 20 },
  metaLabel: { fontSize: 13, color: colors.textLight, marginBottom: 6 },
  progressBar: {
    height: 10,
    backgroundColor: colors.inputBg,
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 5,
  },
  buscadorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  buscadorIcono: { fontSize: 16, marginRight: 8 },
  buscadorInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.text,
  },
  buscadorLimpiar: { fontSize: 16, color: colors.textLight, paddingLeft: 8 },
  galeriaScroll: { marginBottom: 20 },
  galeriaItem: { width: 120, borderRadius: 10, overflow: 'hidden', backgroundColor: colors.white, elevation: 1 },
  galeriaImg: { width: 120, height: 88 },
  galeriaLabel: { fontSize: 11, color: colors.textLight, padding: 6, textAlign: 'center' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: colors.text, marginBottom: 12 },
  sinResultados: { alignItems: 'center', paddingVertical: 32 },
  sinResultadosTexto: { fontSize: 15, color: colors.textLight },
});
