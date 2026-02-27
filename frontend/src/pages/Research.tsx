import { Box, Typography } from '@mui/material'
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome'
import Chat from '../components/Chat'

export default function Research() {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 56px)', p: 2.5, gap: 2 }}>

      {/* Page header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 0.5 }}>
        <Box sx={{
          width: 32,
          height: 32,
          borderRadius: 2,
          background: 'linear-gradient(135deg, rgba(98,84,232,0.1) 0%, rgba(90,77,232,0.1) 100%)',
          border: '1px solid rgba(98,84,232,0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}>
          <AutoAwesomeIcon sx={{ fontSize: 16, color: 'primary.light' }} />
        </Box>
        <Box>
          <Typography fontWeight={700} fontSize={15} letterSpacing="-0.01em">Research</Typography>
          <Typography fontSize={12} color="text.disabled">Chat across all papers in your library</Typography>
        </Box>
      </Box>

      {/* Chat panel */}
      <Box sx={{
        flexGrow: 1,
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 3,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.paper',
      }}>
        <Chat placeholder="Ask a question across all your papers…" mode="research" />
      </Box>
    </Box>
  )
}
