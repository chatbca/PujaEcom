import React from 'react';
import { Box, Typography, Skeleton } from '@mui/material';
import { TrendingUp, TrendingDown, TrendingFlat } from '@mui/icons-material';
import { CLAY } from '../theme/theme';

/**
 * StatCard — KPI metric card with icon, value, growth indicator
 *
 * @param {object} props
 * @param {React.ReactNode} props.icon
 * @param {string} props.title
 * @param {string|number} props.value
 * @param {number} props.growth        positive = up, negative = down, 0 = flat
 * @param {string} props.growthLabel   e.g. "vs last month"
 * @param {string} props.iconColor     hex color for icon background
 * @param {boolean} props.loading
 */
const StatCard = ({
  icon,
  title,
  value,
  growth,
  growthLabel = 'vs last month',
  iconColor = CLAY.gold,
  loading = false,
  sx = {},
}) => {
  const isPositive = growth > 0;
  const isNegative = growth < 0;

  const growthColor = isPositive
    ? '#27AE60'
    : isNegative
    ? '#C0392B'
    : CLAY.warmGrey;

  const GrowthIcon = isPositive
    ? TrendingUp
    : isNegative
    ? TrendingDown
    : TrendingFlat;

  if (loading) {
    return (
      <Box sx={{ p: 3, borderRadius: '28px', ...sx }}>
        <Skeleton variant="circular" width={52} height={52} sx={{ mb: 2 }} />
        <Skeleton width="60%" height={20} sx={{ mb: 1 }} />
        <Skeleton width="40%" height={36} sx={{ mb: 1 }} />
        <Skeleton width="50%" height={16} />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        p: 3,
        background: `var(--clay-ivory, #FFFDF8)`,
        borderRadius: '28px',
        boxShadow: CLAY.shadowCard,
        border: `1px solid rgba(212,175,55,0.12)`,
        transition: 'box-shadow 0.25s ease, transform 0.25s ease',
        '&:hover': {
          boxShadow: CLAY.shadowMedium,
          transform: 'translateY(-3px)',
        },
        display: 'flex',
        flexDirection: 'column',
        gap: 0.5,
        ...sx,
      }}
    >
      {/* Icon Circle */}
      <Box
        sx={{
          width: 52,
          height: 52,
          borderRadius: '16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: `${iconColor}18`,
          border: `1.5px solid ${iconColor}30`,
          mb: 1.5,
          color: iconColor,
          fontSize: 26,
        }}
      >
        {icon}
      </Box>

      {/* Title */}
      <Typography
        variant="overline"
        sx={{
          color: CLAY.warmGrey,
          fontWeight: 600,
          fontSize: '0.7rem',
          lineHeight: 1.2,
          letterSpacing: '0.1em',
        }}
      >
        {title}
      </Typography>

      {/* Value */}
      <Typography
        variant="h3"
        sx={{
          fontFamily: '"Cinzel", serif',
          fontWeight: 700,
          fontSize: '1.65rem',
          color: CLAY.maroon,
          lineHeight: 1.2,
          my: 0.5,
        }}
      >
        {value}
      </Typography>

      {/* Growth */}
      {growth !== undefined && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
          <GrowthIcon sx={{ fontSize: 16, color: growthColor }} />
          <Typography
            variant="caption"
            sx={{ color: growthColor, fontWeight: 700, fontSize: '0.78rem' }}
          >
            {isPositive ? '+' : ''}{growth}%
          </Typography>
          <Typography
            variant="caption"
            sx={{ color: CLAY.warmGrey, fontSize: '0.73rem' }}
          >
            {growthLabel}
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default StatCard;
