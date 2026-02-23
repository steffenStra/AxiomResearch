import { useEffect, useRef, useState } from 'react'
import { api } from '../api'
import type { Paper } from '../api'
import {
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Divider,
  Paper as MuiPaper,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  Typography,
} from '@mui/material'
import UploadFileIcon from '@mui/icons-material/UploadFile'
import TravelExploreIcon from '@mui/icons-material/TravelExplore'

export default function Library() {
  const [papers, setPapers] = useState<Paper[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [tab, setTab] = useState(0)

  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    api.papers.list()
      .then(setPapers)
      .finally(() => setLoading(false))
  }, [])

  const selectedPaper = papers.find(p => p.id === selectedId) ?? null

  const uploadPaper = () => fileInputRef.current?.click()

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    e.target.value = ''
    const result = await api.papers.upload(file)
    // Refresh the list after upload
    const updated = await api.papers.list()
    setPapers(updated)
    setSelectedId(result.id)
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 80px)', p: 2, gap: 2 }}>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />

      {/* Top toolbar */}
      <Box sx={{ display: 'flex', gap: 1 }}>
        <Button variant="contained" disableElevation startIcon={<UploadFileIcon />} onClick={uploadPaper}>
          Upload
        </Button>
        <Button variant="outlined" startIcon={<TravelExploreIcon />}>
          arXiv
        </Button>
      </Box>

      {/* Main content */}
      <Box sx={{ display: 'flex', flexGrow: 1, gap: 2, overflow: 'hidden' }}>

        {/* Left: paper table */}
        <TableContainer component={MuiPaper} variant="outlined" sx={{ width: 420, flexShrink: 0, borderRadius: 2 }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
              <CircularProgress size={28} />
            </Box>
          ) : (
            <Table stickyHeader size="small">
              <TableHead>
                <TableRow>
                  <TableCell><Typography fontWeight={600} fontSize={13}>Title</Typography></TableCell>
                  <TableCell><Typography fontWeight={600} fontSize={13}>Authors</Typography></TableCell>
                  <TableCell><Typography fontWeight={600} fontSize={13}>Status</Typography></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {papers.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={3}>
                      <Typography fontSize={13} color="text.secondary" sx={{ py: 2, textAlign: 'center' }}>
                        No papers yet — upload one to get started
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
                {papers.map(paper => (
                  <TableRow
                    key={paper.id}
                    hover
                    selected={paper.id === selectedId}
                    onClick={() => setSelectedId(paper.id === selectedId ? null : paper.id)}
                    sx={{ cursor: 'pointer' }}
                  >
                    <TableCell>
                      <Typography fontSize={13}>{paper.title ?? '—'}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography fontSize={13} color="text.secondary">
                        {paper.authors?.join(', ') ?? '—'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={paper.status}
                        size="small"
                        color={paper.status === 'processed' ? 'success' : 'default'}
                        variant="outlined"
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </TableContainer>

        {/* Right: tabs panel */}
        <MuiPaper variant="outlined" sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', borderRadius: 2, overflow: 'hidden' }}>
          <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}>
            <Tab label="Details" />
            <Tab label="Chat" />
          </Tabs>

          <Box sx={{ flexGrow: 1, p: 3, overflow: 'auto' }}>
            {!selectedPaper ? (
              <Typography color="text.secondary">Select a paper to view its details</Typography>
            ) : tab === 0 ? (
              <PaperDetails paper={selectedPaper} />
            ) : (
              <Typography color="text.secondary">
                Chat about <strong>{selectedPaper.title}</strong> — coming soon
              </Typography>
            )}
          </Box>
        </MuiPaper>

      </Box>
    </Box>
  )
}

function PaperDetails({ paper }: { paper: Paper }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Typography variant="h6" fontWeight={700} lineHeight={1.3}>
        {paper.title ?? 'Untitled'}
      </Typography>

      {paper.authors?.length > 0 && (
        <Box>
          <Typography fontSize={12} color="text.secondary" fontWeight={600} mb={0.5}>AUTHORS</Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
            {paper.authors.map((a, i) => (
              <Chip key={i} label={a} size="small" />
            ))}
          </Box>
        </Box>
      )}

      <Divider />

      {paper.abstract && (
        <Box>
          <Typography fontSize={12} color="text.secondary" fontWeight={600} mb={0.5}>ABSTRACT</Typography>
          <Typography fontSize={14} lineHeight={1.7} color="text.primary">
            {paper.abstract}
          </Typography>
        </Box>
      )}

      <Divider />

      <Box sx={{ display: 'flex', gap: 3 }}>
        <Box>
          <Typography fontSize={12} color="text.secondary" fontWeight={600}>STATUS</Typography>
          <Chip
            label={paper.status}
            size="small"
            color={paper.status === 'processed' ? 'success' : 'default'}
            variant="outlined"
            sx={{ mt: 0.5 }}
          />
        </Box>
        <Box>
          <Typography fontSize={12} color="text.secondary" fontWeight={600}>UPLOADED</Typography>
          <Typography fontSize={13} mt={0.5}>
            {new Date(paper.uploaded_at).toLocaleDateString()}
          </Typography>
        </Box>
      </Box>

      <Divider />

      <Box>
        <Typography fontSize={12} color="text.secondary" fontWeight={600} mb={1}>PDF</Typography>
        <Box
          component="iframe"
          src={api.papers.fileUrl(paper.id)}
          sx={{ width: '100%', height: 600, border: 'none', borderRadius: 1 }}
          title={paper.title ?? 'PDF Viewer'}
        />
      </Box>
    </Box>
  )
}
