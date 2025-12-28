import { HTMLAttributes, forwardRef } from 'react';

interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  center?: boolean;
}

const Container = forwardRef<HTMLDivElement, ContainerProps>(
  ({ size = 'lg', center = true, className = '', children, ...props }, ref) => {
    const baseClasses = 'w-full px-4 sm:px-6 lg:px-8';

    const sizes = {
      sm: 'max-w-3xl',
      md: 'max-w-5xl',
      lg: 'max-w-7xl',
      xl: 'max-w-[1400px]',
      full: 'max-w-none'
    };

    const classes = `
      ${baseClasses}
      ${sizes[size]}
      ${center ? 'mx-auto' : ''}
      ${className}
    `.trim().replace(/\s+/g, ' ');

    return (
      <div ref={ref} className={classes} {...props}>
        {children}
      </div>
    );
  }
);

Container.displayName = 'Container';

export default Container;