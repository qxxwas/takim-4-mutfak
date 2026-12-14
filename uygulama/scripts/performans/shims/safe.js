import * as React from 'react';
export const useSafeAreaInsets = () => ({ top: 0, bottom: 0, left: 0, right: 0 });
export const SafeAreaProvider = ({ children }) => children;
export const SafeAreaView = ({ children }) => children;
