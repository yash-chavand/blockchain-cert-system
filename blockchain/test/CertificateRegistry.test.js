const { expect } = require("chai");
const { ethers } = require("hardhat");
const crypto     = require("crypto");

describe("CertificateRegistry", function () {
  let registry, owner, institute, user;

  const hash = (data) => "0x" + crypto.createHash("sha256").update(data).digest("hex");

  beforeEach(async () => {
    [owner, institute, user] = await ethers.getSigners();
    const F = await ethers.getContractFactory("CertificateRegistry");
    registry = await F.deploy();
    await registry.deployed();
  });

  it("sets owner correctly", async () => {
    expect(await registry.owner()).to.equal(owner.address);
  });

  it("issues a certificate", async () => {
    await registry.issueCertificate("CERT-001", hash("John|CS|2024"));
    expect((await registry.getTotalCertificates()).toNumber()).to.equal(1);
  });

  it("prevents duplicate IDs", async () => {
    await registry.issueCertificate("CERT-001", hash("John|CS|2024"));
    await expect(registry.issueCertificate("CERT-001", hash("Jane|Math|2024")))
      .to.be.revertedWith("Certificate ID already exists");
  });

  it("verifies authentic certificate", async () => {
    const h = hash("John|CS|2024");
    await registry.issueCertificate("CERT-001", h);
    const [exists, isValid, isAuthentic] = await registry.verifyCertificate("CERT-001", h);
    expect(exists).to.be.true;
    expect(isValid).to.be.true;
    expect(isAuthentic).to.be.true;
  });

  it("detects tampered certificate", async () => {
    await registry.issueCertificate("CERT-001", hash("John|CS|2024"));
    const [,, isAuthentic] = await registry.verifyCertificate("CERT-001", hash("John|FAKE|2024"));
    expect(isAuthentic).to.be.false;
  });

  it("revokes a certificate", async () => {
    await registry.issueCertificate("CERT-001", hash("John|CS|2024"));
    await registry.revokeCertificate("CERT-001");
    const [, isValid] = await registry.verifyCertificate("CERT-001", hash("John|CS|2024"));
    expect(isValid).to.be.false;
  });
});
