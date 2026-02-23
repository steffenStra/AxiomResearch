import { Paper, Typography, Button, Box } from '@mui/material'
import { NavLink } from 'react-router'

export default function Header() {
  return (
    <Box sx={{ px: 3, pt: 2 }}>
      <Paper
        elevation={2}
        sx={{
          display: 'flex',
          alignItems: 'center',
          px: 3,
          py: 1,
          borderRadius: 3,
        }}
      >
        <Typography
          variant="h6"
          fontWeight={700}
          sx={{ color: 'primary.main', mr: 4, whiteSpace: 'nowrap' }}
        >
          AxiomResearch
        </Typography>

        <Box sx={{ display: 'flex', gap: 0.5, flexGrow: 1 }}>
          <Button component={NavLink} to="/research" color="inherit" size="small">
            Research
          </Button>
          <Button component={NavLink} to="/library" color="inherit" size="small">
            Library
          </Button>
        </Box>

        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          <Button component={NavLink} to="/signin" color="inherit" size="small">
            Sign in
          </Button>
          <Button
            component={NavLink}
            to="/signup"
            variant="contained"
            size="small"
            disableElevation
            sx={{ borderRadius: 2, px: 2 }}
          >
            Sign up
          </Button>
        </Box>
      </Paper>
    </Box>
  )
}
