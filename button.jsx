// shadcn/ui Button primitive, adapted to HiveVerse's existing CSS design tokens.
// https://ui.shadcn.com/docs/components/radix/button
// Radix Slot + CVA preserve the shadcn Button variant and asChild API.
import React from 'react';
import {Slot} from '@radix-ui/react-slot';
import {cva} from 'class-variance-authority';
import {clsx} from 'clsx';
import {motion,useReducedMotion} from 'framer-motion';

export const buttonVariants=cva('hv-button',{
  variants:{
    variant:{
      default:'hv-button-default',
      outline:'hv-button-outline',
      secondary:'hv-button-secondary',
      ghost:'hv-button-ghost',
      destructive:'hv-button-destructive',
      link:'hv-button-link',
      plain:'hv-button-plain'
    },
    size:{
      default:'hv-button-md',
      sm:'hv-button-sm',
      lg:'hv-button-lg',
      icon:'hv-button-icon'
    }
  },
  defaultVariants:{variant:'default',size:'default'}
});

export const Button=React.forwardRef(function Button(
 {className,variant='default',size='default',asChild=false,type='button',disabled=false,...props},ref
){
 const reduce=useReducedMotion();
 const shared={ref,'data-slot':'button','data-variant':variant,'data-size':size,className:clsx(buttonVariants({variant,size}),className)};
 if(asChild)return <Slot {...shared} {...props}/>;
 const animated=!disabled&&!reduce;
 return <motion.button {...shared} type={type} disabled={disabled} {...props}
   whileHover={animated&&variant!=='plain'?{y:-1}:undefined}
   whileTap={animated?{scale:.975}:undefined}
   transition={{type:'spring',stiffness:420,damping:28,mass:.52}}/>;
});
Button.displayName='Button';
