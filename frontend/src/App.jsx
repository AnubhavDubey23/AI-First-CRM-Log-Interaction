import React, { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { fetchMaterials, fetchSamples } from './store/slices/interactionSlice'
import { fetchAllHCPs } from './store/slices/hcpSlice'
import LogInteractionScreen from './components/LogInteraction/LogInteractionScreen'

export default function App() {
  const dispatch = useDispatch()

  useEffect(() => {
    dispatch(fetchMaterials())
    dispatch(fetchSamples())
    dispatch(fetchAllHCPs())
  }, [dispatch])

  return <LogInteractionScreen />
}
