import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Player, TierEnum, useCreatePlayer, useUpdatePlayer, getListPlayersQueryKey, getGetStatsQueryKey, getGetTierSummaryQueryKey } from "@api-client";
import { useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "../../components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel } from "../../components/ui/form";
import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { TIER_ORDER, TIER_POINTS, TIER_COLORS, META_KEYS, META_LABELS, META_ICONS, calcPoints, type MetaKey } from "../../lib/constants";
import { toast } from "sonner";
import { Loader2, Calculator } from "lucide-react";

const tierEnumValues = ["HT1", "LT1", "HT2", "LT2", "HT3", "LT3", "HT4", "LT4", "HT5", "LT5"] as const;
const tierOptional = z.enum(tierEnumValues).nullable().optional();

const formSchema = z.object({
  username: z.string().min(1, "Username is required"),
  avatarUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  tier: z.enum(tierEnumValues),
  game: z.string().default("Blox Fruit"),
  metaTiers: z.object({
    ttk: tierOptional,
    control: tierOptional,
    skill: tierOptional,
    unskill: tierOptional,
  }).optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface PlayerFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  player?: Player;
}

const NONE_VALUE = "__none__";

function TierSelect({ value, onChange }: { value: TierEnum | null | undefined; onChange: (v: TierEnum | null) => void }) {
  return (
    <Select value={value ?? NONE_VALUE} onValueChange={(v) => onChange(v === NONE_VALUE ? null : v as TierEnum)}>
      <SelectTrigger className="bg-black/50 border-white/10 font-display font-bold text-sm h-9">
        <SelectValue placeholder="—" />
      </SelectTrigger>
      <SelectContent className="bg-card border-white/10 text-white">
        <SelectItem value={NONE_VALUE} className="text-white/30">— Sin tier —</SelectItem>
        {TIER_ORDER.map((t) => (
          <SelectItem key={t} value={t} className="font-display font-bold">
            <span style={{ color: TIER_COLORS[t] }}>{t}</span>
            <span className="ml-2 text-white/40 text-[10px]">{TIER_POINTS[t]} pts</span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function PlayerFormDialog({ open, onOpenChange, player }: PlayerFormDialogProps) {
  const queryClient = useQueryClient();
  const createMutation = useCreatePlayer();
  const updateMutation = useUpdatePlayer();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: "",
      avatarUrl: "",
      tier: "HT5",
      game: "Blox Fruit",
      metaTiers: { ttk: null, control: null, skill: null, unskill: null },
    }
  });

  const metaTiersWatched = useWatch({ control: form.control, name: "metaTiers" });
  const autoPoints = calcPoints((metaTiersWatched ?? {}) as Partial<Record<MetaKey, TierEnum | null>>);

  useEffect(() => {
    if (open) {
      if (player) {
        const mt = (player.metaTiers ?? {}) as Record<string, TierEnum | null>;
        form.reset({
          username: player.username,
          avatarUrl: player.avatarUrl || "",
          tier: player.tier,
          game: player.game,
          metaTiers: {
            ttk: mt.ttk ?? null,
            control: mt.control ?? null,
            skill: mt.skill ?? null,
            unskill: mt.unskill ?? null,
          },
        });
      } else {
        form.reset({
          username: "",
          avatarUrl: "",
          tier: "HT5",
          game: "Blox Fruit",
          metaTiers: { ttk: null, control: null, skill: null, unskill: null },
        });
      }
    }
  }, [open, player, form]);

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: getListPlayersQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetTierSummaryQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
  };

  const onSubmit = (values: FormValues) => {
    const payload = {
      username: values.username,
      avatarUrl: values.avatarUrl || undefined,
      tier: values.tier,
      game: values.game,
      metaTiers: values.metaTiers,
    };

    if (player) {
      updateMutation.mutate(
        { id: player.id, data: payload as Parameters<typeof updateMutation.mutate>[0]["data"] },
        {
          onSuccess: () => { toast.success("Jugador actualizado"); invalidateAll(); onOpenChange(false); },
          onError: () => toast.error("Error al actualizar"),
        }
      );
    } else {
      createMutation.mutate(
        { data: payload as Parameters<typeof createMutation.mutate>[0]["data"] },
        {
          onSuccess: () => { toast.success("Jugador añadido"); invalidateAll(); onOpenChange(false); },
          onError: () => toast.error("Error al crear"),
        }
      );
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[440px] bg-card border-white/10 text-white max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display font-bold tracking-widest text-xl">
            {player ? "EDITAR JUGADOR" : "NUEVO JUGADOR"}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground text-xs">
            Los puntos se calculan automáticamente según los tiers asignados.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 py-2">
            {/* Username */}
            <FormField control={form.control} name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground font-bold">Username</FormLabel>
                  <FormControl>
                    <Input placeholder="Nombre del jugador" {...field} className="bg-black/50 border-white/10" />
                  </FormControl>
                </FormItem>
              )}
            />

            {/* Overall tier */}
            <FormField control={form.control} name="tier"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground font-bold">Tier General</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="bg-black/50 border-white/10 font-display font-bold">
                        <SelectValue placeholder="Seleccionar tier" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="bg-card border-white/10 text-white">
                      {TIER_ORDER.map((t) => (
                        <SelectItem key={t} value={t} className="font-display font-bold">
                          <span style={{ color: TIER_COLORS[t] }}>{t}</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />

            {/* Avatar URL */}
            <FormField control={form.control} name="avatarUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground font-bold">Avatar URL (opcional)</FormLabel>
                  <FormControl>
                    <Input placeholder="https://..." {...field} className="bg-black/50 border-white/10" />
                  </FormControl>
                </FormItem>
              )}
            />

            {/* Meta tiers + auto points */}
            <div className="border border-white/[0.08] rounded-lg p-4 space-y-3 bg-black/20">
              <div className="flex items-center justify-between">
                <p className="text-xs uppercase tracking-widest text-muted-foreground font-bold">Roles por Categoría</p>
                <div className="flex items-center gap-1.5 bg-[#f5c842]/10 border border-[#f5c842]/25 rounded px-2 py-1">
                  <Calculator className="w-3 h-3 text-[#f5c842]" />
                  <span className="text-[#f5c842] font-display font-bold text-sm">{autoPoints.toLocaleString()} pts</span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {META_KEYS.map((mk) => (
                  <FormField key={mk} control={form.control}
                    name={`metaTiers.${mk}` as `metaTiers.${MetaKey}`}
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-2 w-[130px] shrink-0">
                            <span className="text-base">{META_ICONS[mk]}</span>
                            <FormLabel className="text-xs font-semibold text-white/60 cursor-pointer m-0">
                              {META_LABELS[mk]}
                            </FormLabel>
                          </div>
                          <FormControl>
                            <TierSelect
                              value={field.value as TierEnum | null}
                              onChange={field.onChange}
                            />
                          </FormControl>
                          {field.value && (
                            <span className="text-[11px] text-white/40 shrink-0 w-[55px] text-right">
                              +{TIER_POINTS[field.value as TierEnum]}
                            </span>
                          )}
                        </div>
                      </FormItem>
                    )}
                  />
                ))}
              </div>

              {autoPoints === 0 && (
                <p className="text-[11px] text-white/25 text-center pt-1">
                  Asigna tiers para calcular los puntos automáticamente
                </p>
              )}
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} className="hover:bg-white/5 hover:text-white">
                Cancelar
              </Button>
              <Button type="submit" disabled={isPending} className="font-display font-bold tracking-widest">
                {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                {player ? "GUARDAR" : "AÑADIR"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
