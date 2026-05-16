import { useState } from "react";
import { useGetStats, useListPlayers, useDeletePlayer, getListPlayersQueryKey, getGetStatsQueryKey, getGetTierSummaryQueryKey, TierEnum, Player } from "@api-client";
import { useQueryClient } from "@tanstack/react-query";
import { TIER_COLORS } from "../../lib/constants";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import { Loader2, Plus, Search, Trash2, Edit } from "lucide-react";
import { toast } from "sonner";
import { PlayerFormDialog } from "./PlayerFormDialog";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../../components/ui/alert-dialog";

export function PlayerDashboard() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<Player | undefined>();
  const [deletingPlayerId, setDeletingPlayerId] = useState<number | null>(null);
  
  const { data: players, isLoading } = useListPlayers();
  const { data: stats } = useGetStats();
  const deleteMutation = useDeletePlayer();

  const filteredPlayers = players?.filter(p => 
    p.username.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = (id: number) => {
    deleteMutation.mutate({ id }, {
      onSuccess: () => {
        toast.success("Player removed from rankings");
        queryClient.invalidateQueries({ queryKey: getListPlayersQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetTierSummaryQueryKey() });
        setDeletingPlayerId(null);
      },
      onError: () => {
        toast.error("Failed to remove player");
      }
    });
  };

  const openEdit = (player: Player) => {
    setEditingPlayer(player);
    setFormOpen(true);
  };

  const openCreate = () => {
    setEditingPlayer(undefined);
    setFormOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card/40 border border-white/5 rounded-xl p-6 backdrop-blur-sm">
          <h3 className="text-sm font-display text-muted-foreground uppercase tracking-widest font-bold mb-2">Total Players</h3>
          <p className="text-3xl font-display font-bold">{stats?.totalPlayers ?? 0}</p>
        </div>
        <div className="bg-card/40 border border-white/5 rounded-xl p-6 backdrop-blur-sm">
          <h3 className="text-sm font-display text-muted-foreground uppercase tracking-widest font-bold mb-2">Top Tier</h3>
          <p className="text-3xl font-display font-bold text-yellow-500">HT1</p>
        </div>
        <div className="bg-card/40 border border-white/5 rounded-xl p-6 backdrop-blur-sm flex items-center justify-center">
          <Button onClick={openCreate} className="w-full h-full text-lg font-display font-bold tracking-widest" variant="default">
            <Plus className="w-5 h-5 mr-2" /> ADD PLAYER
          </Button>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-card/40 border border-white/5 rounded-xl backdrop-blur-sm overflow-hidden flex flex-col">
        <div className="p-4 border-b border-white/5 flex items-center gap-4 bg-black/20">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search username..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-black/40 border-white/10"
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-black/40">
              <TableRow className="border-white/5 hover:bg-transparent">
                <TableHead className="font-display font-bold tracking-widest text-muted-foreground">PLAYER</TableHead>
                <TableHead className="font-display font-bold tracking-widest text-muted-foreground text-center">TIER</TableHead>
                <TableHead className="font-display font-bold tracking-widest text-muted-foreground text-right">POINTS</TableHead>
                <TableHead className="w-[100px] font-display font-bold tracking-widest text-muted-foreground text-right">ACTIONS</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={4} className="h-32 text-center">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" />
                  </TableCell>
                </TableRow>
              ) : filteredPlayers?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="h-32 text-center text-muted-foreground">
                    No players found.
                  </TableCell>
                </TableRow>
              ) : (
                filteredPlayers?.map((player) => (
                  <TableRow key={player.id} className="border-white/5 hover:bg-white/[0.02]">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-10 h-10 rounded-full border-2 flex flex-shrink-0 overflow-hidden"
                          style={{ borderColor: TIER_COLORS[player.tier] }}
                        >
                          {player.avatarUrl ? (
                            <img src={player.avatarUrl} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center font-display font-bold text-sm bg-black/50" style={{ color: TIER_COLORS[player.tier] }}>
                              {player.username.substring(0,2).toUpperCase()}
                            </div>
                          )}
                        </div>
                        <span className="font-bold text-white font-display text-lg">{player.username}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <span 
                        className="inline-block px-3 py-1 rounded-full font-display font-bold text-sm bg-black/50 border border-white/10"
                        style={{ color: TIER_COLORS[player.tier] }}
                      >
                        {player.tier}
                      </span>
                    </TableCell>
                    <TableCell className="text-right font-display font-bold text-lg text-white">
                      {player.points.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-white" onClick={() => openEdit(player)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10" onClick={() => setDeletingPlayerId(player.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <PlayerFormDialog 
        open={formOpen} 
        onOpenChange={setFormOpen} 
        player={editingPlayer} 
      />

      <AlertDialog open={!!deletingPlayerId} onOpenChange={(open) => !open && setDeletingPlayerId(null)}>
        <AlertDialogContent className="bg-card border-white/10 text-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display font-bold text-2xl">Delete Player</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Are you sure? This action cannot be undone. This will permanently remove the player from the tier list.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-transparent border-white/10 text-white hover:bg-white/5 hover:text-white">Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => deletingPlayerId && handleDelete(deletingPlayerId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
