import * as React from 'react';
export const Link = ({ children, asChild }) => (asChild ? children : React.createElement('a', {}, children));
const yon = { push() {}, replace() {}, back() {}, navigate() {}, setParams() {} };
export const useRouter = () => yon;
export const router = yon;
export const useLocalSearchParams = () => ({});
export const useGlobalSearchParams = () => ({});
export const usePathname = () => '/';
export const useSegments = () => [];
export function useFocusEffect(cb) { React.useEffect(() => cb(), []); }
export const useNavigation = () => ({ addListener: () => () => {}, setOptions() {} });
const Bos = ({ children }) => children ?? null;
export const Stack = Object.assign(Bos, { Screen: () => null });
export const Tabs = Object.assign(Bos, { Screen: () => null });
export const Redirect = () => null;
export const Head = Bos;
export const ScrollViewStyleReset = () => null;
