const { ethers } = require("hardhat");
const fs   = require("fs");
const path = require("path");

async function main() {
  console.log("\n=== CertChain Contract Deployment ===\n");

  const [deployer] = await ethers.getSigners();
  const balance    = await deployer.getBalance();
  console.log("Deployer  :", deployer.address);
  console.log("Balance   :", ethers.utils.formatEther(balance), "ETH\n");

  const Factory  = await ethers.getContractFactory("CertificateRegistry");
  const contract = await Factory.deploy();
  await contract.deployed();

  console.log("Contract  :", contract.address);
  console.log("Tx hash   :", contract.deployTransaction.hash);

  // Load ABI
  const artifactPath = path.join(__dirname, "../artifacts/contracts/CertificateRegistry.sol/CertificateRegistry.json");
  const artifact     = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
  const network      = await ethers.provider.getNetwork();

  const info = {
    contractAddress: contract.address,
    abi:             artifact.abi,
    network:         network.name,
    chainId:         network.chainId,
    deployedAt:      new Date().toISOString(),
    deployer:        deployer.address,
  };

  // Write to blockchain dir
  fs.writeFileSync(path.join(__dirname, "../deployment.json"), JSON.stringify(info, null, 2));

  // Write to backend
  const beDir = path.join(__dirname, "../../backend/src/config");
  if (!fs.existsSync(beDir)) fs.mkdirSync(beDir, { recursive: true });
  fs.writeFileSync(path.join(beDir, "contract.json"), JSON.stringify(info, null, 2));

  // Write to frontend
  const feDir = path.join(__dirname, "../../frontend/src/config");
  if (!fs.existsSync(feDir)) fs.mkdirSync(feDir, { recursive: true });
  fs.writeFileSync(path.join(feDir, "contract.json"), JSON.stringify(info, null, 2));

  const total = await contract.getTotalCertificates();
  console.log("\n✅ Deployment complete!");
  console.log("   contract.json saved to backend/src/config/");
  console.log("   contract.json saved to frontend/src/config/");
  console.log("   Total certs on chain:", total.toString(), "(expected 0)\n");
}

main().then(() => process.exit(0)).catch(err => { console.error(err); process.exit(1); });
