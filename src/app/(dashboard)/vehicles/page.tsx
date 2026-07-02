import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { vehicleViews } from "@/lib/placeholder-data";
import { formatDate } from "@/lib/format";

export const metadata = {
  title: "Vehicles Viewed",
};

export default function VehiclesPage() {
  return (
    <>
      <PageHeader
        title="Vehicles Viewed"
        description="VIN-level tracking of vehicle detail page activity"
        badge={`${vehicleViews.length} vehicles`}
      />

      <div className="flex-1 p-6">
        <div className="rounded-lg border border-border/60 bg-card shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Vehicle</TableHead>
                <TableHead>Stock #</TableHead>
                <TableHead>VIN</TableHead>
                <TableHead className="text-center">Views</TableHead>
                <TableHead className="text-center">Unique Visitors</TableHead>
                <TableHead className="text-center">Avg Time</TableHead>
                <TableHead className="text-center">Form Starts</TableHead>
                <TableHead className="text-center">Click-to-Call</TableHead>
                <TableHead>Last Viewed</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {vehicleViews.map((vehicle) => (
                <TableRow key={vehicle.id} className="cursor-pointer hover:bg-muted/50">
                  <TableCell>
                    <Link href={`/vehicles/${vehicle.id}`} className="block">
                      <p className="text-sm font-medium">
                        {vehicle.year} {vehicle.make} {vehicle.model}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {vehicle.trim}
                      </p>
                    </Link>
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    <Link href={`/vehicles/${vehicle.id}`} className="block">
                      {vehicle.stockNumber}
                    </Link>
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    <Link href={`/vehicles/${vehicle.id}`} className="block">
                      {vehicle.vin}
                    </Link>
                  </TableCell>
                  <TableCell className="text-center font-medium">
                    <Link href={`/vehicles/${vehicle.id}`} className="block">
                      {vehicle.views}
                    </Link>
                  </TableCell>
                  <TableCell className="text-center">
                    <Link href={`/vehicles/${vehicle.id}`} className="block">
                      {vehicle.uniqueVisitors}
                    </Link>
                  </TableCell>
                  <TableCell className="text-center text-sm">
                    <Link href={`/vehicles/${vehicle.id}`} className="block">
                      {vehicle.avgTimeOnPage}
                    </Link>
                  </TableCell>
                  <TableCell className="text-center">
                    <Link href={`/vehicles/${vehicle.id}`} className="block">
                      <span
                        className={
                          vehicle.formStarts > 10
                            ? "font-medium text-emerald-600"
                            : ""
                        }
                      >
                        {vehicle.formStarts}
                      </span>
                    </Link>
                  </TableCell>
                  <TableCell className="text-center">
                    <Link href={`/vehicles/${vehicle.id}`} className="block">
                      <span
                        className={
                          vehicle.clickToCalls > 5
                            ? "font-medium text-emerald-600"
                            : ""
                        }
                      >
                        {vehicle.clickToCalls}
                      </span>
                    </Link>
                  </TableCell>
                  <TableCell className="text-sm">
                    <Link href={`/vehicles/${vehicle.id}`} className="block">
                      {formatDate(vehicle.lastViewedAt)}
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </>
  );
}
