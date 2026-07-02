"use client";

import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { VehicleIntelligence } from "@/lib/shopper-intelligence/types";

interface InventoryRankTableProps {
  vehicles: VehicleIntelligence[];
}

function HotScoreBadge({ score }: { score: number }) {
  const variant =
    score >= 75 ? "default" : score >= 55 ? "secondary" : "outline";

  return (
    <Badge
      variant={variant}
      className={cn(
        "font-mono",
        score >= 75 && "bg-emerald-600 hover:bg-emerald-600",
        score >= 55 && score < 75 && "bg-primary"
      )}
    >
      {score}
    </Badge>
  );
}

export function InventoryRankTable({ vehicles }: InventoryRankTableProps) {
  return (
    <div className="rounded-lg border border-border/60 bg-card shadow-sm">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">#</TableHead>
            <TableHead>Vehicle</TableHead>
            <TableHead className="text-center">Hot Score</TableHead>
            <TableHead className="text-center">VDP Views</TableHead>
            <TableHead className="text-center">Unique</TableHead>
            <TableHead className="text-center">Returning</TableHead>
            <TableHead className="text-center">Finance</TableHead>
            <TableHead className="text-center">Trade</TableHead>
            <TableHead className="text-center">Forms</TableHead>
            <TableHead className="text-center">Submits</TableHead>
            <TableHead className="text-center">Avg Score</TableHead>
            <TableHead className="text-center">Momentum</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {vehicles.map((vehicle) => (
            <TableRow key={vehicle.id} className="hover:bg-muted/40">
              <TableCell className="font-mono text-xs text-muted-foreground">
                {vehicle.rank}
              </TableCell>
              <TableCell>
                <Link href={`/vehicles/${vehicle.id}`} className="block">
                  <p className="text-sm font-medium">
                    {vehicle.year} {vehicle.make} {vehicle.model}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {vehicle.trim} · {vehicle.stockNumber}
                  </p>
                </Link>
              </TableCell>
              <TableCell className="text-center">
                <HotScoreBadge score={vehicle.hotInventoryScore} />
              </TableCell>
              <TableCell className="text-center text-sm">{vehicle.vdpViews}</TableCell>
              <TableCell className="text-center text-sm">
                {vehicle.uniqueVisitors}
              </TableCell>
              <TableCell className="text-center text-sm">
                {vehicle.returningVisitors}
              </TableCell>
              <TableCell className="text-center text-sm">
                {vehicle.financeClicks}
              </TableCell>
              <TableCell className="text-center text-sm">
                {vehicle.tradeClicks}
              </TableCell>
              <TableCell className="text-center text-sm">
                {vehicle.formStarts}
              </TableCell>
              <TableCell className="text-center text-sm font-medium text-emerald-600">
                {vehicle.formSubmissions}
              </TableCell>
              <TableCell className="text-center text-sm">
                {vehicle.avgLeadScore}
              </TableCell>
              <TableCell className="text-center">
                <span
                  className={cn(
                    "text-sm font-medium",
                    vehicle.momentumPct > 0
                      ? "text-emerald-600"
                      : vehicle.momentumPct < 0
                        ? "text-red-500"
                        : "text-muted-foreground"
                  )}
                >
                  {vehicle.momentumPct > 0 ? "+" : ""}
                  {vehicle.momentumPct}%
                </span>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
