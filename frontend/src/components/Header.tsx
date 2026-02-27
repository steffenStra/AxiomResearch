import { Box, Button, Typography } from '@mui/material'
import { NavLink } from 'react-router'

export default function Header() {
  return (
    <Box
      component="header"
      sx={{
        display: 'flex',
        alignItems: 'center',
        px: 3,
        height: 56,
        borderBottom: '1px solid',
        borderColor: 'divider',
        backdropFilter: 'blur(12px)',
        bgcolor: 'rgba(255,255,255,0.85)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      {/* Brand */}
      <Typography
        fontWeight={700}
        fontSize={15}
        sx={{
          mr: 5,
          background: 'linear-gradient(135deg, #6254E8 0%, #7C6EFA 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          letterSpacing: '-0.02em',
          whiteSpace: 'nowrap',
          userSelect: 'none',
        }}
      >
        AxiomResearch
      </Typography>

      {/* Nav links */}
      <Box sx={{ display: 'flex', gap: 0.5, flexGrow: 1 }}>
        {[
          { label: 'Research', to: '/research' },
          { label: 'Library', to: '/library' },
        ].map(({ label, to }) => (
          <Button
            key={to}
            component={NavLink}
            to={to}
            size="small"
            sx={{
              fontSize: 13,
              fontWeight: 500,
              color: 'text.secondary',
              px: 1.5,
              borderRadius: 2,
              '&.active': {
                color: 'text.primary',
                bgcolor: 'action.selected',
              },
              '&:hover': {
                color: 'text.primary',
                bgcolor: 'action.hover',
              },
            }}
          >
            {label}
          </Button>
        ))}
      </Box>

    </Box>
  )
}
