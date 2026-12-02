import { useState } from 'react'
import Navbar from './components/Navbar'
import AuctionArena from './components/AuctionArena'
import PlayerManager from './components/PlayerManager'
import TeamManager from './components/TeamManager'
import SquadSummary from './components/SquadSummary'
import { useAuctionStorage } from './hooks/useAuctionStorage'
import './assets/auction.css'

export default function App() {
  const [activeTab, setActiveTab] = useState('arena')

  const {
    players,
    teams,
    activePlayer,
    currentBid,
    leadingTeam,
    leadingTeamId,
    bidLogs,
    auctionPhase,
    remainingPlayers,
    unsoldPlayers,
    reauctionPool,
    soldPlayers,
    selectPlayer,
    pickRandomPlayer,
    startUnsoldReauction,
    addPlayers,
    updatePlayer,
    deletePlayer,
    addTeam,
    updateTeam,
    deleteTeam,
    placeBid,
    markSold,
    markUnsold,
    getTeamBidLimit,
    maxSquadSize,
    resetAuction,
    loadSampleData,
    clearAllPlayers,
    clearAllTeams,
    importAuctionData
  } = useAuctionStorage()

  const handleSelectForAuction = (playerId) => {
    selectPlayer(playerId)
    setActiveTab('arena')
  }

  return (
    <div className="app-container">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        players={players}
        teams={teams}
        bidLogs={bidLogs}
        auctionPhase={auctionPhase}
        playerCount={players.length}
        teamCount={teams.length}
        soldCount={soldPlayers.length}
        onResetAuction={resetAuction}
        onLoadSampleData={loadSampleData}
        onClearAllPlayers={clearAllPlayers}
        onClearAllTeams={clearAllTeams}
        onImportAuctionData={importAuctionData}
      />

      <main className="main-content">
        {activeTab === 'arena' && (
          <AuctionArena
            teams={teams}
            activePlayer={activePlayer}
            currentBid={currentBid}
            leadingTeam={leadingTeam}
            leadingTeamId={leadingTeamId}
            bidLogs={bidLogs}
            auctionPhase={auctionPhase}
            remainingPlayers={remainingPlayers}
            unsoldPlayers={unsoldPlayers}
            reauctionPool={reauctionPool}
            getTeamBidLimit={getTeamBidLimit}
            maxSquadSize={maxSquadSize}
            onPickRandom={pickRandomPlayer}
            onStartUnsoldReauction={startUnsoldReauction}
            onPlaceBid={placeBid}
            onMarkSold={markSold}
            onMarkUnsold={markUnsold}
          />
        )}

        {activeTab === 'players' && (
          <PlayerManager
            players={players}
            teams={teams}
            onAddPlayers={addPlayers}
            onUpdatePlayer={updatePlayer}
            onDeletePlayer={deletePlayer}
            onSelectForAuction={handleSelectForAuction}
          />
        )}

        {activeTab === 'teams' && (
          <TeamManager
            teams={teams}
            players={players}
            maxSquadSize={maxSquadSize}
            onAddTeam={addTeam}
            onUpdateTeam={updateTeam}
            onDeleteTeam={deleteTeam}
          />
        )}

        {activeTab === 'squads' && (
          <SquadSummary teams={teams} players={players} maxSquadSize={maxSquadSize} />
        )}
      </main>
    </div>
  )
}
