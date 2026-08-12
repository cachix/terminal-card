{
  description = "Render syntax-highlighted snippets in terminal-style cards";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixos-25.11";

  outputs = { self, nixpkgs }:
    let
      systems = [
        "x86_64-linux"
        "aarch64-linux"
        "x86_64-darwin"
        "aarch64-darwin"
      ];
      forAllSystems = nixpkgs.lib.genAttrs systems;
      packageJson = builtins.fromJSON (builtins.readFile ./package.json);
    in
    {
      packages = forAllSystems (
        system:
        let
          pkgs = nixpkgs.legacyPackages.${system};
          inherit (pkgs) lib;
          browserPath = lib.makeBinPath (lib.optionals pkgs.stdenv.isLinux [ pkgs.chromium ]);
          source = lib.fileset.toSource {
            root = ./.;
            fileset = lib.fileset.unions [
              ./bin
              ./src
              ./test
              ./LICENSE
              ./README.md
              ./package-lock.json
              ./package.json
            ];
          };
        in
        rec {
          terminal-card = pkgs.buildNpmPackage {
            pname = "terminal-card";
            version = packageJson.version;
            src = source;

            npmDepsHash = "sha256-v1qS//8YvBOHP9OMeei9TDX6AK7f4n5GXzYS42sLxp0=";
            dontNpmBuild = true;

            nativeBuildInputs = [ pkgs.makeWrapper ];

            doCheck = true;
            checkPhase = ''
              runHook preCheck
              npm test
              runHook postCheck
            '';

            installPhase = ''
              runHook preInstall

              packageDirectory="$out/lib/node_modules/@cachix/terminal-card"
              mkdir -p "$packageDirectory" "$out/bin"
              cp -r bin src node_modules package.json "$packageDirectory/"
              install -Dm644 README.md "$out/share/doc/terminal-card/README.md"
              install -Dm644 LICENSE "$out/share/licenses/terminal-card/LICENSE"

              makeWrapper ${lib.getExe pkgs.nodejs} "$out/bin/terminal-card" \
                --add-flags "$packageDirectory/bin/terminal-card.mjs" \
                ${lib.optionalString pkgs.stdenv.isLinux "--prefix PATH : ${browserPath}"}

              runHook postInstall
            '';

            meta = {
              description = "Render syntax-highlighted snippets in terminal-style cards";
              homepage = "https://github.com/cachix/terminal-card";
              license = lib.licenses.asl20;
              mainProgram = "terminal-card";
              platforms = systems;
            };
          };

          default = terminal-card;
        }
      );

      apps = forAllSystems (system: rec {
        terminal-card = {
          type = "app";
          program = "${self.packages.${system}.terminal-card}/bin/terminal-card";
          meta.description = "Render syntax-highlighted snippets in terminal-style cards";
        };
        default = terminal-card;
      });

      devShells = forAllSystems (
        system:
        let
          pkgs = nixpkgs.legacyPackages.${system};
        in
        {
          default = pkgs.mkShell {
            packages = [ pkgs.nodejs ] ++ pkgs.lib.optionals pkgs.stdenv.isLinux [ pkgs.chromium ];
          };
        }
      );
    };
}
