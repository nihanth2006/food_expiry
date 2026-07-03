import React from "react";
import { useGetFefoRecommendations } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function Fefo() {
  const { data, isLoading } = useGetFefoRecommendations();

  if (isLoading) return <div>Loading...</div>;
  if (!data) return null;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">FEFO Control</h1>
      <p className="text-muted-foreground">First Expired, First Out recommendations to minimize waste.</p>

      <div className="grid gap-6">
        <Card className="border-orange-500/20 shadow-orange-500/5">
          <CardHeader>
            <CardTitle className="text-orange-500 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-orange-500" />
              Sell First (Critical)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead>Expiry</TableHead>
                  <TableHead className="text-right">Quantity</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.sellFirst.map((fefo) => (
                  <TableRow key={fefo.item.id}>
                    <TableCell className="font-medium">{fefo.item.name}</TableCell>
                    <TableCell><Badge variant="outline" className="bg-orange-500/10 text-orange-500">{fefo.reason}</Badge></TableCell>
                    <TableCell>{new Date(fefo.item.expiryDate).toLocaleDateString()}</TableCell>
                    <TableCell className="text-right">{fefo.item.quantity}</TableCell>
                  </TableRow>
                ))}
                {data.sellFirst.length === 0 && <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground">No critical items</TableCell></TableRow>}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-amber-500 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-amber-500" />
              Medium Priority
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead>Expiry</TableHead>
                  <TableHead className="text-right">Quantity</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.mediumPriority.map((fefo) => (
                  <TableRow key={fefo.item.id}>
                    <TableCell className="font-medium">{fefo.item.name}</TableCell>
                    <TableCell><Badge variant="outline" className="bg-amber-500/10 text-amber-500">{fefo.reason}</Badge></TableCell>
                    <TableCell>{new Date(fefo.item.expiryDate).toLocaleDateString()}</TableCell>
                    <TableCell className="text-right">{fefo.item.quantity}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
