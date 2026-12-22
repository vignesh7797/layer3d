import { createElement, useEffect, type HTMLAttributes, type ReactNode } from 'react';
import { defineLayer3DElements, type Layer3DVariant } from '@layer3d/elements';

function useRegisterLayer3D(): void {
  useEffect(() => {
    defineLayer3DElements();
  }, []);
}

export interface L3BaseProps extends HTMLAttributes<HTMLElement> {
  color?: string;
  variant?: Layer3DVariant;
  children?: ReactNode;
}

export interface L3CardProps extends L3BaseProps {
  depth?: number;
}

export function L3Card({ color, depth, variant, className, children, ...rest }: L3CardProps) {
  useRegisterLayer3D();
  return createElement(
    'l3-card',
    {
      ...rest,
      color,
      variant,
      depth: depth !== undefined ? String(depth) : undefined,
      class: className,
    },
    children
  );
}

export function L3Button({ color, variant, className, children, ...rest }: L3BaseProps) {
  useRegisterLayer3D();
  return createElement(
    'l3-button',
    {
      ...rest,
      color,
      variant,
      class: className,
    },
    children
  );
}

export function L3Badge({ color, variant, className, children, ...rest }: L3BaseProps) {
  useRegisterLayer3D();
  return createElement(
    'l3-badge',
    {
      ...rest,
      color,
      variant,
      class: className,
    },
    children
  );
}

export type { Layer3DVariant };
