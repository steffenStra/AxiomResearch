import { useEffect, useRef, useState } from 'react'
import { api } from '../api'
import type { Paper } from '../api'
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  IconButton,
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
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import UploadFileIcon from '@mui/icons-material/UploadFile'
import TravelExploreIcon from '@mui/icons-material/TravelExplore'
import LocalLibraryIcon from '@mui/icons-material/LocalLibrary'
import Chat from '../components/Chat'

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
    const updated = await api.papers.list()
    setPapers(updated)
    setSelectedId(result.id)
  }

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    await api.papers.delete(id)
    setPapers(prev => prev.filter(p => p.id !== id))
    if (selectedId === id) setSelectedId(null)
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 56px)', p: 2.5, gap: 2 }}>

      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />


      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box sx={{
          width: 32,
          height: 32,
          borderRadius: 2,
          background: 'linear-gradient(135deg, rgba(98,84,232,0.1) 0%, rgba(90,77,232,0.1) 100%)',
          border: '1px solid rgba(51, 51, 51, 0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}>
          <LocalLibraryIcon sx={{ fontSize: 16, color: 'primary.light' }} />
        </Box>
        <Box>
          <Typography fontWeight={700} fontSize={15} letterSpacing="-0.01em">Library</Typography>
          <Typography fontSize={12} color="text.disabled">
            {papers.length} {papers.length === 1 ? 'paper' : 'papers'}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<TravelExploreIcon sx={{ fontSize: 15 }} />}
            sx={{
              fontSize: 13,
              borderRadius: 2,
              borderColor: 'divider',
              color: 'text.secondary',
              '&:hover': { borderColor: 'primary.main', color: 'primary.light' },
            }}
          >
            arXiv
          </Button>
          <Button
            variant="contained"
            size="small"
            disableElevation
            startIcon={<UploadFileIcon sx={{ fontSize: 15 }} />}
            onClick={uploadPaper}
            sx={{ fontSize: 13, borderRadius: 2 }}
          >
            Upload PDF
          </Button>
        </Box>
      </Box>

      {/* Main content */}
      <Box sx={{ display: 'flex', flexGrow: 1, gap: 2, overflow: 'hidden' }}>

        {/* Left: paper list */}
        <TableContainer
          component={MuiPaper}
          variant="outlined"
          sx={{ width: 400, flexShrink: 0, borderRadius: 3, overflow: 'hidden' }}
        >
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
              <CircularProgress size={24} sx={{ color: 'primary.light' }} />
            </Box>
          ) : (
            <Table stickyHeader size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ width: '100%' }}>Title</TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>Date</TableCell>
                  <TableCell padding="checkbox" />
                </TableRow>
              </TableHead>
              <TableBody>
                {papers.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={3} sx={{ border: 0 }}>
                      <Typography fontSize={13} color="text.disabled" sx={{ py: 4, textAlign: 'center' }}>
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
                    sx={{
                      cursor: 'pointer',
                      '&.Mui-selected': { bgcolor: 'action.selected' },
                      '&.Mui-selected:hover': { bgcolor: 'action.selected' },
                    }}
                  >
                    <TableCell>
                      <Typography fontSize={13} fontWeight={paper.id === selectedId ? 600 : 400} noWrap sx={{ maxWidth: 220 }}>
                        {paper.title ?? '—'}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      <Typography fontSize={12} color="text.secondary">
                        {new Date(paper.uploaded_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </Typography>
                    </TableCell>
                    <TableCell padding="checkbox">
                      <IconButton
                        size="small"
                        onClick={(e) => handleDelete(e, paper.id)}
                        sx={{ color: 'text.disabled', '&:hover': { color: 'error.main' } }}
                      >
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </TableContainer>

        {/* Right: detail / chat panel */}
        <MuiPaper
          variant="outlined"
          sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', borderRadius: 3, overflow: 'hidden' }}
        >
          <Tabs
            value={tab}
            onChange={(_, v) => setTab(v)}
            sx={{ borderBottom: '1px solid', borderColor: 'divider', px: 2, minHeight: 44 }}
          >
            <Tab label="Details" sx={{ minHeight: 44, fontSize: 13 }} />
            <Tab label="Chat" sx={{ minHeight: 44, fontSize: 13 }} />
          </Tabs>

          <Box sx={{ flexGrow: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            {!selectedPaper ? (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexGrow: 1 }}>
                <Typography fontSize={13} color="text.disabled">Select a paper to view its details</Typography>
              </Box>
            ) : tab === 0 ? (
              <Box sx={{ p: 3, overflow: 'auto', flexGrow: 1 }}>
                <PaperDetails paper={selectedPaper} />
              </Box>
            ) : (
              <Chat
                paperId={selectedPaper.id}
                placeholder={`Ask anything about "${selectedPaper.title ?? 'this paper'}"`}
              />
            )}
          </Box>
        </MuiPaper>

      </Box>
    </Box>
  )
}

function PaperDetails({ paper }: { paper: Paper }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      <Typography fontWeight={700} fontSize={17} lineHeight={1.35} letterSpacing="-0.01em">
        {paper.title ?? 'Untitled'}
      </Typography>

      {paper.authors?.length > 0 && (
        <Box>
          <Typography fontSize={11} color="text.disabled" fontWeight={600} letterSpacing="0.07em" mb={1}>
            AUTHORS
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
            {paper.authors.map((a, i) => (
              <Chip
                key={i}
                label={a}
                size="small"
                sx={{ fontSize: '0.7rem', bgcolor: 'grey.100', border: '1px solid', borderColor: 'divider' }}
              />
            ))}
          </Box>
        </Box>
      )}

      <Divider />

      {paper.abstract && (
        <Box>
          <Typography fontSize={11} color="text.disabled" fontWeight={600} letterSpacing="0.07em" mb={1}>
            ABSTRACT
          </Typography>
          <Typography fontSize={13} lineHeight={1.75} color="text.secondary">
            {paper.abstract}
          </Typography>
        </Box>
      )}

      <Divider />

      <Box sx={{ display: 'flex', gap: 4 }}>
        <Box>
          <Typography fontSize={11} color="text.disabled" fontWeight={600} letterSpacing="0.07em" mb={0.75}>
            STATUS
          </Typography>
          <Chip
            label={paper.status}
            size="small"
            color={paper.status === 'processed' ? 'success' : 'default'}
            variant="outlined"
            sx={{ fontSize: '0.7rem' }}
          />
        </Box>
        <Box>
          <Typography fontSize={11} color="text.disabled" fontWeight={600} letterSpacing="0.07em" mb={0.75}>
            UPLOADED
          </Typography>
          <Typography fontSize={13} color="text.secondary">
            {new Date(paper.uploaded_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
          </Typography>
        </Box>
      </Box>

      <Divider />

      <Box>
        <Typography fontSize={11} color="text.disabled" fontWeight={600} letterSpacing="0.07em" mb={1.5}>
          PDF
        </Typography>
        <Box
          component="iframe"
          src={api.papers.fileUrl(paper.id)}
          sx={{
            width: '100%',
            height: 600,
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 2,
          }}
          title={paper.title ?? 'PDF Viewer'}
        />
      </Box>
    </Box>
  )
}
