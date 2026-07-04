'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@nova/ui';

export default function MemoryPage() {
  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-xl font-bold mb-6">Memory</h1>
      <Card>
        <CardHeader>
          <CardTitle className="text-sm text-muted-foreground">No Memories Stored</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Memory entries will appear here as you interact with BEGUN.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
