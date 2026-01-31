import { StyleSheet, Platform } from 'react-native';

export const COLORS = {
  primary: '#fbbf24',
  primaryDark: '#f59e0b',
  bgDark: '#022c22',
  bgDarker: '#064e3b',
  textWhite: '#FFFFFF',
  textMuted: '#94a3b8',
  textDark: '#000000',
  inputBg: '#1e293b',
  cardBg: 'rgba(15, 23, 42, 0.8)',
  borderLight: 'rgba(255,255,255,0.1)',
  success: '#22c55e',
};

const bs = StyleSheet.create({
  // Flex utilities
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  col: {
    flex: 1,
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  // Spacing utilities
  mb1: { marginBottom: 4 },
  mb2: { marginBottom: 8 },
  mb3: { marginBottom: 16 },
  mb4: { marginBottom: 24 },
  mb5: { marginBottom: 40 },
  
  p3: { padding: 16 },
  p4: { padding: 24 },
  p5: { padding: 32 },
  
  gap1: { gap: 4 },
  gap2: { gap: 8 },
  gap3: { gap: 12 },

  // Layout Containers
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  
  // Components
  card: {
    width: '90%',
    backgroundColor: COLORS.cardBg,
    borderRadius: 30,
    padding: 30,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
    maxWidth: 500, // Safe default for desktop
  },
  
  // Text Styles
  textWhite: {
    color: COLORS.textWhite,
  },
  textPrimary: {
    color: COLORS.primary,
  },
  textMuted: {
    color: COLORS.textMuted,
  },
  h1: {
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 4,
    color: COLORS.textWhite,
    textAlign: 'center',
  },
  label: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1.5,
    color: COLORS.textMuted,
    textTransform: 'uppercase',
  },
  
  // Form Elements
  formControl: {
    width: '100%',
    height: 55,
    backgroundColor: COLORS.inputBg,
    borderRadius: 15,
    paddingHorizontal: 20,
    color: COLORS.textWhite,
    fontSize: 18,
    fontWeight: '600',
    borderWidth: 1,
    borderColor: '#334155',
  },
  
  // Buttons
  btn: {
    width: '100%',
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 5,
  },
  btnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    gap: 12,
  },
  btnText: {
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 1,
  },
});

export default bs;
