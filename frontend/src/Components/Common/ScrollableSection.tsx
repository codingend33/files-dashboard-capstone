/* eslint-disable @typescript-eslint/naming-convention */
import { styled } from '@mui/material';
import { CSSProperties } from 'react';
import SimpleBar, { Props as ISimpleBarProps } from 'simplebar-react';

interface IScrollableSectionProps extends ISimpleBarProps {
  style?: CSSProperties;
}

const CustomSimpleBar = styled(SimpleBar)<IScrollableSectionProps>(({ theme, style }) => ({
  '&::-webkit-scrollbar': {
    '-webkit-appearance': 'none',
    '&:vertical': {
      width: '11px',
    },
    '&:horizontal': {
      height: '11px',
    },
  },
  '&::-webkit-scrollbar-thumb': {
    borderRadius: '8px',
    border: `2px solid ${theme.colours.core.white}`,
    backgroundColor: 'rgba(0, 0, 0, .5)',
    color: 'green',
  },
  ...style,
}));

export function ScrollableSection({
  children,
  style,
  ...rest
}: IScrollableSectionProps): JSX.Element {
  return (
    <CustomSimpleBar style={style} {...rest}>
      {children}
    </CustomSimpleBar>
  );
}
