import { Button, cn, Label } from "@pinio/ui";
import { Bold, Italic, Link2, List } from "lucide-react";
import { useRef, type ReactNode } from "react";

const defaultBody = `Beste {naam},

We nodigen je uit om deel te nemen aan ons onderzoek. Jouw input helpt ons om gericht te verbeteren.

<a href="{link}">Start de vragenlijst</a>

Het duurt ongeveer 5 minuten.

Met vriendelijke groet,
Onderzoek BV`;

type EmailComposerProps = {
  className?: string;
};

function ToolbarButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="h-7 w-7 text-muted-foreground hover:text-foreground"
      aria-label={label}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}

export function EmailComposer({ className }: EmailComposerProps) {
  const editorRef = useRef<HTMLDivElement>(null);

  const exec = (command: string, value?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
  };

  const insertLink = () => {
    exec("createLink", "{link}");
  };

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-center justify-between">
        <Label>Bericht</Label>
        <p className="text-xs text-muted-foreground">Gebruik {"{naam}"} en {"{link}"}</p>
      </div>

      <div className="overflow-hidden rounded-md border border-input bg-transparent shadow-sm transition-colors focus-within:ring-2 focus-within:ring-ring">
        <div className="flex items-center gap-0.5 border-b border-input bg-muted px-2 py-1.5">
          <ToolbarButton label="Vet" onClick={() => exec("bold")}>
            <Bold className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton label="Cursief" onClick={() => exec("italic")}>
            <Italic className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton label="Lijst" onClick={() => exec("insertUnorderedList")}>
            <List className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton label="Link invoegen" onClick={insertLink}>
            <Link2 className="h-4 w-4" />
          </ToolbarButton>
        </div>

        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          className="min-h-[200px] w-full px-3 py-2 text-sm leading-relaxed text-foreground outline-none [&_a]:text-primary [&_a]:underline"
          dangerouslySetInnerHTML={{ __html: defaultBody.replace(/\n/g, "<br />") }}
        />
      </div>
    </div>
  );
}
