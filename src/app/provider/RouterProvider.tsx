import { BrowserRouter } from 'react-router-dom';
import { ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

export function RouterProvider({ children }: Props) {
  return <BrowserRouter>{children}</BrowserRouter>;
}