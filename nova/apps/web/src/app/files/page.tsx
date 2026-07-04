'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@nova/ui';

export default function FilesPage() {
  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-xl font-bold mb-6">File Explorer</h1>
      <Card>
        <CardHeader>
          <CardTitle className="text-sm text-muted-foreground">No Workspace Open</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Open a project from the Projects page to browse files.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
